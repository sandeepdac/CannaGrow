import { db } from "./db";
import { environmentalReadings, grows } from "@shared/schema";
import { eq, and, desc, gte, sql } from "drizzle-orm";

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
  // Simplified thresholds for cannabis cultivation
  private thresholds = {
    temperature: { min: 18, max: 28, optimalMin: 20, optimalMax: 26 },
    humidity: { min: 35, max: 70, optimalMin: 40, optimalMax: 60 },
    ph: { min: 5.5, max: 7.0, optimalMin: 5.8, optimalMax: 6.8 },
    co2Level: { min: 400, max: 1500, optimalMin: 800, optimalMax: 1200 },
    lightIntensity: { min: 200, max: 1000, optimalMin: 400, optimalMax: 900 }
  };

  async analyzeEnvironmentalData(userId: number, accountId: number): Promise<ActionableInsight[]> {
    const insights: ActionableInsight[] = [];
    
    // Get user's grows
    const userGrows = await db.select()
      .from(grows)
      .where(
        and(
          eq(grows.userId, userId),
          eq(grows.accountId, accountId)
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
      .limit(50);

    if (readings.length === 0) return insights;

    // Analyze temperature
    const tempReadings = readings.filter(r => r.temperature !== null);
    if (tempReadings.length > 0) {
      const avgTemp = tempReadings.reduce((sum, r) => sum + Number(r.temperature), 0) / tempReadings.length;
      const latestTemp = Number(tempReadings[0].temperature);
      
      if (latestTemp > this.thresholds.temperature.max) {
        insights.push({
          title: "Temperature Too High",
          description: `Current temperature (${latestTemp.toFixed(1)}°C) exceeds safe limits`,
          severity: latestTemp > 30 ? 'critical' : 'high',
          category: 'environmental',
          priority: 9,
          recommendations: [
            "Increase ventilation immediately",
            "Add air conditioning or cooling fans",
            "Check for heat sources near plants",
            "Adjust lighting schedule to reduce heat load"
          ],
          actionSteps: [
            { step: "Turn on exhaust fans or AC", priority: 1, timeframe: "Immediate" },
            { step: "Monitor temperature every 15 minutes", priority: 2, timeframe: "Next 2 hours" },
            { step: "Adjust lighting intensity if needed", priority: 3, timeframe: "Within 4 hours" }
          ],
          expectedOutcome: "Temperature reduced to 20-26°C range within 2-4 hours",
          riskLevel: latestTemp > 30 ? 'severe' : 'high',
          confidence: 0.95,
          dataPoints: tempReadings.length,
          module: 'Environment'
        });
      } else if (latestTemp < this.thresholds.temperature.min) {
        insights.push({
          title: "Temperature Too Low",
          description: `Current temperature (${latestTemp.toFixed(1)}°C) below optimal range`,
          severity: latestTemp < 15 ? 'high' : 'medium',
          category: 'environmental',
          priority: 7,
          recommendations: [
            "Increase heating in grow space",
            "Check for cold drafts and seal gaps",
            "Adjust lighting schedule for more heat",
            "Consider space heater with thermostat"
          ],
          actionSteps: [
            { step: "Add heating source", priority: 1, timeframe: "Within 1 hour" },
            { step: "Check for air leaks", priority: 2, timeframe: "Within 2 hours" },
            { step: "Monitor plant response", priority: 3, timeframe: "Next 6 hours" }
          ],
          expectedOutcome: "Temperature raised to 20-26°C range",
          riskLevel: latestTemp < 15 ? 'high' : 'moderate',
          confidence: 0.90,
          dataPoints: tempReadings.length,
          module: 'Environment'
        });
      }
    }

    // Analyze humidity
    const humidityReadings = readings.filter(r => r.humidity !== null);
    if (humidityReadings.length > 0) {
      const latestHumidity = Number(humidityReadings[0].humidity);
      
      if (latestHumidity > this.thresholds.humidity.max) {
        insights.push({
          title: "Humidity Too High",
          description: `Current humidity (${latestHumidity.toFixed(1)}%) increases mold risk`,
          severity: latestHumidity > 75 ? 'critical' : 'high',
          category: 'environmental',
          priority: 8,
          recommendations: [
            "Increase air circulation immediately",
            "Add dehumidifier to grow space",
            "Reduce watering frequency",
            "Install exhaust fans"
          ],
          actionSteps: [
            { step: "Turn on dehumidifier or fans", priority: 1, timeframe: "Immediate" },
            { step: "Reduce watering schedule", priority: 2, timeframe: "Next watering" },
            { step: "Check plants for mold signs", priority: 3, timeframe: "Daily for 1 week" }
          ],
          expectedOutcome: "Humidity reduced to 40-60% range, mold risk minimized",
          riskLevel: latestHumidity > 75 ? 'severe' : 'high',
          confidence: 0.92,
          dataPoints: humidityReadings.length,
          module: 'Environment'
        });
      } else if (latestHumidity < this.thresholds.humidity.min) {
        insights.push({
          title: "Humidity Too Low",
          description: `Current humidity (${latestHumidity.toFixed(1)}%) may stress plants`,
          severity: 'medium',
          category: 'environmental',
          priority: 6,
          recommendations: [
            "Add humidifier to grow space",
            "Place water trays for evaporation",
            "Increase watering frequency slightly",
            "Reduce ventilation temporarily"
          ],
          actionSteps: [
            { step: "Add humidity source", priority: 1, timeframe: "Within 2 hours" },
            { step: "Monitor plant leaves for stress", priority: 2, timeframe: "Daily" },
            { step: "Adjust ventilation settings", priority: 3, timeframe: "Within 4 hours" }
          ],
          expectedOutcome: "Humidity increased to 40-60% optimal range",
          riskLevel: 'moderate',
          confidence: 0.85,
          dataPoints: humidityReadings.length,
          module: 'Environment'
        });
      }
    }

    // Analyze pH
    const phReadings = readings.filter(r => r.ph !== null);
    if (phReadings.length > 0) {
      const latestPh = Number(phReadings[0].ph);
      
      if (latestPh > this.thresholds.ph.max || latestPh < this.thresholds.ph.min) {
        insights.push({
          title: `pH ${latestPh > this.thresholds.ph.max ? 'Too High' : 'Too Low'}`,
          description: `Current pH (${latestPh.toFixed(1)}) affects nutrient uptake`,
          severity: 'high',
          category: 'nutrition',
          priority: 8,
          recommendations: [
            `Add pH ${latestPh > this.thresholds.ph.max ? 'down' : 'up'} solution`,
            "Check pH meter calibration",
            "Test nutrient solution pH",
            "Flush with pH-balanced water if needed"
          ],
          actionSteps: [
            { step: `Adjust pH with ${latestPh > this.thresholds.ph.max ? 'down' : 'up'} solution`, priority: 1, timeframe: "Within 1 hour" },
            { step: "Re-test pH after 2 hours", priority: 2, timeframe: "2 hours" },
            { step: "Monitor plant response", priority: 3, timeframe: "Next 24 hours" }
          ],
          expectedOutcome: "pH stabilized in 5.8-6.8 range for optimal nutrient uptake",
          riskLevel: 'high',
          confidence: 0.88,
          dataPoints: phReadings.length,
          module: 'Environment'
        });
      }
    }

    return insights.sort((a, b) => b.priority - a.priority);
  }

  async generateDashboardSummary(userId: number, accountId: number): Promise<{
    totalInsights: number;
    criticalCount: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
    insights: ActionableInsight[];
  }> {
    const envInsights = await this.analyzeEnvironmentalData(userId, accountId);
    
    // Sort by priority
    const sortedInsights = envInsights.sort((a, b) => b.priority - a.priority);

    // Count by severity
    const counts = {
      critical: sortedInsights.filter(i => i.severity === 'critical').length,
      high: sortedInsights.filter(i => i.severity === 'high').length,
      medium: sortedInsights.filter(i => i.severity === 'medium').length,
      low: sortedInsights.filter(i => i.severity === 'low').length,
    };

    return {
      totalInsights: sortedInsights.length,
      criticalCount: counts.critical,
      highCount: counts.high,
      mediumCount: counts.medium,
      lowCount: counts.low,
      insights: sortedInsights.slice(0, 10) // Top 10 insights
    };
  }
}

export const aiInsightsService = new AIInsightsService();