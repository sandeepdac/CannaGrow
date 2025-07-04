import { db } from "./db";
import { environmentalReadings, grows, plantObservations, harvests, lightingSchedules } from "@shared/schema";
import { eq, and, desc, gte, sql } from "drizzle-orm";

export interface InsightTrigger {
  parameter: string;
  value: number;
  threshold: {
    min?: number;
    max?: number;
    optimal?: { min: number; max: number };
  };
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: 'high' | 'low' | 'range';
}

export interface ActionableInsight {
  id?: number;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'environmental' | 'nutrition' | 'lighting' | 'pest' | 'harvest';
  priority: number;
  recommendations: string[];
  actionSteps: {
    step: string;
    priority: number;
    timeframe: string;
    equipment?: string[];
  }[];
  expectedOutcome: string;
  riskLevel: 'minimal' | 'moderate' | 'high' | 'severe';
  confidence: number;
  dataPoints: number;
  module: string;
}

export class AIInsightsService {
  // Default parameter thresholds for cannabis cultivation
  private defaultThresholds = {
    temperature: {
      vegetative: { min: 20, max: 28, optimal: { min: 22, max: 26 } },
      flowering: { min: 18, max: 26, optimal: { min: 20, max: 24 } },
      unit: "°C"
    },
    humidity: {
      vegetative: { min: 40, max: 70, optimal: { min: 50, max: 60 } },
      flowering: { min: 35, max: 50, optimal: { min: 40, max: 45 } },
      unit: "%"
    },
    ph: {
      hydroponic: { min: 5.5, max: 6.5, optimal: { min: 5.8, max: 6.2 } },
      soil: { min: 6.0, max: 7.0, optimal: { min: 6.2, max: 6.8 } },
      unit: "pH"
    },
    co2: {
      vegetative: { min: 400, max: 1200, optimal: { min: 800, max: 1000 } },
      flowering: { min: 400, max: 1500, optimal: { min: 1000, max: 1200 } },
      unit: "ppm"
    },
    light: {
      vegetative: { min: 200, max: 600, optimal: { min: 400, max: 500 } },
      flowering: { min: 600, max: 1000, optimal: { min: 800, max: 900 } },
      unit: "PPFD"
    }
  };

  async analyzeEnvironmentalData(userId: number, accountId: number, growId?: number): Promise<ActionableInsight[]> {
    const insights: ActionableInsight[] = [];
    
    // Get user's grows first to filter environmental readings
    const userGrows = await db.select()
      .from(grows)
      .where(
        and(
          eq(grows.userId, userId),
          eq(grows.accountId, accountId),
          growId ? eq(grows.id, growId) : undefined
        )
      );

    if (userGrows.length === 0) return insights;

    const growIds = userGrows.map(g => g.id);
    
    // Get recent environmental readings (last 24 hours)
    const readings = await db.select()
      .from(environmentalReadings)
      .where(
        and(
          sql`${environmentalReadings.growId} IN (${sql.join(growIds, sql`, `)})`,
          gte(environmentalReadings.timestamp, new Date(Date.now() - 24 * 60 * 60 * 1000))
        )
      )
      .orderBy(desc(environmentalReadings.timestamp))
      .limit(100);

    if (readings.length === 0) return insights;

    // Get grow stage for context
    const growStage = growId ? await this.getGrowStage(growId) : 'vegetative';

    // Analyze each parameter
    const parameters = ['temperature', 'humidity', 'ph', 'co2', 'light'];
    
    for (const param of parameters) {
      const paramReadings = readings.filter(r => r[param as keyof typeof r] !== null);
      if (paramReadings.length === 0) continue;

      const values = paramReadings.map(r => Number(r[param as keyof typeof r]));
      const avgValue = values.reduce((a, b) => a + b, 0) / values.length;
      const recentValue = values[0];

      const threshold = this.getThreshold(param, growStage);
      const trigger = this.evaluateThreshold(param, recentValue, threshold);

      if (trigger) {
        const insight = await this.generateInsight(trigger, avgValue, values.length, 'environmental', 'Environment');
        insights.push(insight);
      }
    }

    return insights;
  }

  async analyzeLightingData(userId: number, accountId: number, growId?: number): Promise<ActionableInsight[]> {
    const insights: ActionableInsight[] = [];
    
    // Get lighting schedules and recent readings
    const schedules = await db.select()
      .from(lightingSchedules)
      .where(
        and(
          eq(lightingSchedules.userId, userId),
          eq(lightingSchedules.accountId, accountId),
          growId ? eq(lightingSchedules.growId, growId) : undefined,
          eq(lightingSchedules.isActive, true)
        )
      );

    const readings = await db.select()
      .from(environmentalReadings)
      .where(
        and(
          eq(environmentalReadings.userId, userId),
          eq(environmentalReadings.accountId, accountId),
          growId ? eq(environmentalReadings.growId, growId) : undefined,
          gte(environmentalReadings.timestamp, new Date(Date.now() - 24 * 60 * 60 * 1000))
        )
      )
      .orderBy(desc(environmentalReadings.timestamp))
      .limit(50);

    // Analyze DLI (Daily Light Integral)
    const lightReadings = readings.filter(r => r.lightIntensity !== null);
    if (lightReadings.length > 0) {
      const avgLight = lightReadings.reduce((sum, r) => sum + Number(r.lightIntensity), 0) / lightReadings.length;
      const growStage = growId ? await this.getGrowStage(growId) : 'vegetative';
      
      const threshold = this.getThreshold('light', growStage);
      const trigger = this.evaluateThreshold('light', avgLight, threshold);

      if (trigger) {
        const insight = await this.generateInsight(trigger, avgLight, lightReadings.length, 'lighting', 'Lighting');
        insights.push(insight);
      }
    }

    // Analyze schedule efficiency
    if (schedules.length > 0) {
      const schedule = schedules[0];
      const photoperiod = schedule.hoursOn || 18;
      const growStage = growId ? await this.getGrowStage(growId) : 'vegetative';
      
      if (growStage === 'flowering' && photoperiod > 12) {
        insights.push({
          title: "Photoperiod Optimization Needed",
          description: `Flowering plants receiving ${photoperiod} hours of light. Switch to 12/12 cycle for proper flower development.`,
          severity: 'high',
          category: 'lighting',
          priority: 8,
          recommendations: [
            "Reduce photoperiod to 12 hours on/12 hours off",
            "Maintain consistent light schedule timing",
            "Monitor for light leaks during dark period"
          ],
          actionSteps: [
            { step: "Adjust timer to 12/12 light cycle", priority: 1, timeframe: "Immediate" },
            { step: "Check for light leaks in grow space", priority: 2, timeframe: "Within 24 hours" },
            { step: "Monitor plant response for 1 week", priority: 3, timeframe: "1 week" }
          ],
          expectedOutcome: "Proper flowering initiation and bud development",
          riskLevel: 'high',
          confidence: 0.95,
          dataPoints: 1,
          module: 'Lighting'
        });
      }
    }

    return insights;
  }

  async analyzePlantHealth(userId: number, accountId: number, growId?: number): Promise<ActionableInsight[]> {
    const insights: ActionableInsight[] = [];
    
    // Get recent plant observations
    const observations = await db.select()
      .from(plantObservations)
      .where(
        and(
          eq(plantObservations.userId, userId),
          eq(plantObservations.accountId, accountId),
          growId ? eq(plantObservations.growId, growId) : undefined,
          gte(plantObservations.observationDate, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
        )
      )
      .orderBy(desc(plantObservations.observationDate))
      .limit(50);

    // Analyze health trends
    const healthIssues = observations.filter(obs => 
      obs.healthStatus && ['poor', 'declining', 'sick'].includes(obs.healthStatus.toLowerCase())
    );

    if (healthIssues.length > 0) {
      const issueTypes = healthIssues.map(obs => obs.notes || '').join(' ');
      const commonIssues = this.extractCommonIssues(issueTypes);
      
      for (const issue of commonIssues) {
        const insight = await this.generatePlantHealthInsight(issue, healthIssues.length, observations.length);
        insights.push(insight);
      }
    }

    // Analyze growth patterns
    const growthObs = observations.filter(obs => obs.height !== null);
    if (growthObs.length >= 3) {
      const growthRates = this.calculateGrowthRates(growthObs);
      if (growthRates.some(rate => rate < 0.5)) { // Less than 0.5cm per day
        insights.push({
          title: "Slow Growth Rate Detected",
          description: "Plants showing slower than expected growth. Review environmental conditions and nutrition.",
          severity: 'medium',
          category: 'nutrition',
          priority: 6,
          recommendations: [
            "Check nutrient solution pH and EC levels",
            "Verify light intensity and duration",
            "Review temperature and humidity ranges",
            "Consider nutrient deficiency testing"
          ],
          actionSteps: [
            { step: "Test pH and EC of nutrient solution", priority: 1, timeframe: "Within 4 hours" },
            { step: "Adjust lighting if below optimal", priority: 2, timeframe: "Same day" },
            { step: "Review feeding schedule", priority: 3, timeframe: "Within 24 hours" }
          ],
          expectedOutcome: "Improved growth rate and plant vigor",
          riskLevel: 'moderate',
          confidence: 0.85,
          dataPoints: growthObs.length,
          module: 'Plants'
        });
      }
    }

    return insights;
  }

  async analyzeHarvestData(userId: number, accountId: number): Promise<ActionableInsight[]> {
    const insights: ActionableInsight[] = [];
    
    // Get recent harvest data
    const recentHarvests = await db.select()
      .from(harvests)
      .where(
        and(
          eq(harvests.userId, userId),
          eq(harvests.accountId, accountId),
          gte(harvests.harvestDate, new Date(Date.now() - 90 * 24 * 60 * 60 * 1000))
        )
      )
      .orderBy(desc(harvests.harvestDate))
      .limit(10);

    if (recentHarvests.length < 2) return insights;

    // Analyze yield trends
    const yields = recentHarvests.map(h => Number(h.wetWeight) || 0);
    const avgYield = yields.reduce((a, b) => a + b, 0) / yields.length;
    const latestYield = yields[0];

    if (latestYield < avgYield * 0.8) { // 20% below average
      insights.push({
        title: "Yield Below Average",
        description: `Latest harvest (${latestYield.toFixed(1)}g) is ${((avgYield - latestYield) / avgYield * 100).toFixed(1)}% below your average yield.`,
        severity: 'medium',
        category: 'harvest',
        priority: 7,
        recommendations: [
          "Review environmental conditions during last grow cycle",
          "Check for pest or disease issues",
          "Evaluate nutrient program effectiveness",
          "Consider strain-specific optimization"
        ],
        actionSteps: [
          { step: "Analyze environmental logs from last grow", priority: 1, timeframe: "Within 24 hours" },
          { step: "Review plant health observations", priority: 2, timeframe: "Within 24 hours" },
          { step: "Plan improvements for next cycle", priority: 3, timeframe: "Before next plant" }
        ],
        expectedOutcome: "Improved yield in next harvest cycle",
        riskLevel: 'moderate',
        confidence: 0.78,
        dataPoints: recentHarvests.length,
        module: 'Harvest'
      });
    }

    return insights;
  }

  async generateDashboardSummary(userId: number, accountId: number): Promise<{
    totalInsights: number;
    criticalCount: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
    insights: (ActionableInsight & { module: string })[];
  }> {
    const allInsights: ActionableInsight[] = [];

    // Gather insights from all modules
    const [envInsights, lightInsights, plantInsights, harvestInsights] = await Promise.all([
      this.analyzeEnvironmentalData(userId, accountId),
      this.analyzeLightingData(userId, accountId),
      this.analyzePlantHealth(userId, accountId),
      this.analyzeHarvestData(userId, accountId)
    ]);

    allInsights.push(...envInsights, ...lightInsights, ...plantInsights, ...harvestInsights);

    // Sort by priority (highest first)
    allInsights.sort((a, b) => b.priority - a.priority);

    // Count by severity
    const counts = {
      critical: allInsights.filter(i => i.severity === 'critical').length,
      high: allInsights.filter(i => i.severity === 'high').length,
      medium: allInsights.filter(i => i.severity === 'medium').length,
      low: allInsights.filter(i => i.severity === 'low').length,
    };

    return {
      totalInsights: allInsights.length,
      criticalCount: counts.critical,
      highCount: counts.high,
      mediumCount: counts.medium,
      lowCount: counts.low,
      insights: allInsights.slice(0, 10) // Top 10 insights
    };
  }

  private getThreshold(parameter: string, growStage: string) {
    const paramThresholds = this.defaultThresholds[parameter as keyof typeof this.defaultThresholds];
    if (!paramThresholds) return null;

    if (parameter === 'ph') {
      return paramThresholds.hydroponic; // Default to hydroponic
    }

    return paramThresholds[growStage as keyof typeof paramThresholds] || paramThresholds.vegetative;
  }

  private evaluateThreshold(parameter: string, value: number, threshold: any): InsightTrigger | null {
    if (!threshold) return null;

    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
    let type: 'high' | 'low' | 'range' = 'range';

    if (value < threshold.min) {
      type = 'low';
      const deviation = (threshold.min - value) / threshold.min;
      severity = deviation > 0.3 ? 'critical' : deviation > 0.2 ? 'high' : deviation > 0.1 ? 'medium' : 'low';
    } else if (value > threshold.max) {
      type = 'high';
      const deviation = (value - threshold.max) / threshold.max;
      severity = deviation > 0.3 ? 'critical' : deviation > 0.2 ? 'high' : deviation > 0.1 ? 'medium' : 'low';
    } else if (threshold.optimal && (value < threshold.optimal.min || value > threshold.optimal.max)) {
      type = value < threshold.optimal.min ? 'low' : 'high';
      severity = 'low';
    } else {
      return null; // Within acceptable range
    }

    return {
      parameter,
      value,
      threshold,
      severity,
      type
    };
  }

  private async generateInsight(trigger: InsightTrigger, avgValue: number, dataPoints: number, category: string, module: string): Promise<ActionableInsight> {
    const { parameter, value, threshold, severity, type } = trigger;
    
    const recommendations = this.getParameterRecommendations(parameter, type, value, threshold);
    const actionSteps = this.getParameterActionSteps(parameter, type, value, threshold);

    return {
      title: `${parameter.charAt(0).toUpperCase() + parameter.slice(1)} ${type === 'high' ? 'Too High' : 'Too Low'}`,
      description: `Current ${parameter} level (${value.toFixed(1)}) is ${type === 'high' ? 'above' : 'below'} optimal range.`,
      severity,
      category: category as any,
      priority: this.calculatePriority(severity, parameter),
      recommendations,
      actionSteps,
      expectedOutcome: `Optimize ${parameter} levels for better plant health and yield`,
      riskLevel: this.mapSeverityToRisk(severity),
      confidence: 0.85,
      dataPoints,
      module
    };
  }

  private getParameterRecommendations(parameter: string, type: 'high' | 'low', value: number, threshold: any): string[] {
    const recommendations: Record<string, Record<string, string[]>> = {
      temperature: {
        high: [
          "Increase ventilation and air circulation",
          "Add air conditioning or cooling system",
          "Adjust lighting schedule to reduce heat",
          "Install exhaust fans to remove hot air"
        ],
        low: [
          "Increase heating in grow space",
          "Check for cold drafts and seal gaps",
          "Adjust lighting schedule for more heat",
          "Install space heater with thermostat"
        ]
      },
      humidity: {
        high: [
          "Increase ventilation and air circulation",
          "Add dehumidifier to grow space",
          "Reduce watering frequency temporarily",
          "Install exhaust fans to remove moist air"
        ],
        low: [
          "Add humidifier to grow space",
          "Increase watering frequency",
          "Place water trays for natural evaporation",
          "Reduce ventilation temporarily"
        ]
      },
      ph: {
        high: [
          "Add pH down solution to nutrient reservoir",
          "Check pH meter calibration",
          "Reduce alkaline nutrients or additives",
          "Flush with pH-balanced water"
        ],
        low: [
          "Add pH up solution to nutrient reservoir",
          "Check pH meter calibration",
          "Reduce acidic nutrients or additives",
          "Flush with pH-balanced water"
        ]
      }
    };

    return recommendations[parameter]?.[type] || [`Adjust ${parameter} levels to optimal range`];
  }

  private getParameterActionSteps(parameter: string, type: 'high' | 'low', value: number, threshold: any) {
    const urgency = this.calculateUrgency(value, threshold, type);
    
    return [
      {
        step: `Immediately adjust ${parameter} control systems`,
        priority: 1,
        timeframe: urgency === 'critical' ? 'Immediate' : 'Within 2 hours'
      },
      {
        step: `Monitor ${parameter} levels every 30 minutes`,
        priority: 2,
        timeframe: 'Next 4 hours'
      },
      {
        step: `Review and optimize ${parameter} control strategy`,
        priority: 3,
        timeframe: 'Within 24 hours'
      }
    ];
  }

  private calculatePriority(severity: string, parameter: string): number {
    const severityWeights = { critical: 10, high: 8, medium: 6, low: 4 };
    const parameterWeights = { temperature: 1, humidity: 1, ph: 0.9, co2: 0.8, light: 0.7 };
    
    return Math.round(
      (severityWeights[severity as keyof typeof severityWeights] || 4) * 
      (parameterWeights[parameter as keyof typeof parameterWeights] || 0.5)
    );
  }

  private mapSeverityToRisk(severity: string): 'minimal' | 'moderate' | 'high' | 'severe' {
    const mapping = {
      low: 'minimal',
      medium: 'moderate',
      high: 'high',
      critical: 'severe'
    };
    return mapping[severity as keyof typeof mapping] || 'moderate';
  }

  private calculateUrgency(value: number, threshold: any, type: 'high' | 'low'): 'immediate' | 'urgent' | 'moderate' {
    const limit = type === 'high' ? threshold.max : threshold.min;
    const deviation = Math.abs(value - limit) / limit;
    
    if (deviation > 0.3) return 'immediate';
    if (deviation > 0.15) return 'urgent';
    return 'moderate';
  }

  private async getGrowStage(growId: number): Promise<string> {
    const grow = await db.select()
      .from(grows)
      .where(eq(grows.id, growId))
      .limit(1);
    
    return grow[0]?.stage || 'vegetative';
  }

  private extractCommonIssues(notes: string): string[] {
    const issues: string[] = [];
    const keywords = {
      'nutrient deficiency': ['yellow', 'yellowing', 'deficiency', 'pale'],
      'pest infestation': ['bugs', 'pests', 'aphids', 'spider mites', 'thrips'],
      'disease': ['mold', 'rot', 'fungus', 'disease', 'spots'],
      'overwatering': ['drooping', 'wilting', 'soggy', 'overwatered'],
      'light stress': ['bleaching', 'burned', 'crispy', 'light burn']
    };

    for (const [issue, words] of Object.entries(keywords)) {
      if (words.some(word => notes.toLowerCase().includes(word))) {
        issues.push(issue);
      }
    }

    return issues;
  }

  private async generatePlantHealthInsight(issue: string, affectedCount: number, totalObservations: number): Promise<ActionableInsight> {
    const insights: Record<string, Partial<ActionableInsight>> = {
      'nutrient deficiency': {
        title: 'Nutrient Deficiency Detected',
        description: `${affectedCount} plants showing signs of nutrient deficiency`,
        severity: 'high',
        category: 'nutrition',
        priority: 8,
        recommendations: [
          'Test nutrient solution pH and EC levels',
          'Check for specific nutrient deficiencies',
          'Adjust feeding schedule and concentrations',
          'Monitor plant response to changes'
        ]
      },
      'pest infestation': {
        title: 'Pest Infestation Alert',
        description: `Pest activity detected on ${affectedCount} plants`,
        severity: 'critical',
        category: 'pest',
        priority: 9,
        recommendations: [
          'Identify specific pest species',
          'Implement integrated pest management',
          'Apply appropriate treatment methods',
          'Quarantine affected plants if necessary'
        ]
      }
    };

    const baseInsight = insights[issue] || {
      title: 'Plant Health Issue',
      description: `${affectedCount} plants showing health concerns`,
      severity: 'medium',
      category: 'nutrition',
      priority: 6,
      recommendations: ['Monitor affected plants closely', 'Review growing conditions']
    };

    return {
      ...baseInsight,
      actionSteps: [
        { step: 'Inspect affected plants immediately', priority: 1, timeframe: 'Within 1 hour' },
        { step: 'Take corrective action', priority: 2, timeframe: 'Within 4 hours' },
        { step: 'Monitor plant recovery', priority: 3, timeframe: 'Next 3 days' }
      ],
      expectedOutcome: 'Improved plant health and recovery',
      riskLevel: 'high',
      confidence: 0.82,
      dataPoints: totalObservations,
      module: 'Plants'
    } as ActionableInsight;
  }

  private calculateGrowthRates(observations: any[]): number[] {
    const rates: number[] = [];
    
    for (let i = 1; i < observations.length; i++) {
      const current = observations[i - 1];
      const previous = observations[i];
      
      if (current.height && previous.height) {
        const heightDiff = Number(current.height) - Number(previous.height);
        const timeDiff = (new Date(current.observationDate).getTime() - new Date(previous.observationDate).getTime()) / (1000 * 60 * 60 * 24);
        
        if (timeDiff > 0) {
          rates.push(heightDiff / timeDiff);
        }
      }
    }
    
    return rates;
  }
}

export const aiInsightsService = new AIInsightsService();