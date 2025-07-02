import axios from "axios";
import { storage } from "./storage";

// DeepSeek AI configuration
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

class DeepSeekClient {
  async createCompletion(messages: any[], maxTokens = 1500, temperature = 0.7) {
    try {
      const response = await axios.post(DEEPSEEK_API_URL, {
        model: "deepseek-chat",
        messages: messages,
        max_tokens: maxTokens,
        temperature: temperature,
        stream: false
      }, {
        headers: {
          'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.choices[0].message.content;
    } catch (error: any) {
      console.error('DeepSeek API error:', error.response?.data || error.message);
      throw error;
    }
  }
}

const deepseek = new DeepSeekClient();

interface CultivationContext {
  activeGrows: any[];
  recentHarvests: any[];
  environmentalData: any[];
  systemAlerts: any[];
  plantObservations: any[];
  lightingSchedules: any[];
}

export class CannabisAIAssistant {
  // Advanced data analytics for LLM-like intelligence
  private analyzeEnvironmentalTrends(readings: any[]): any {
    if (readings.length < 2) return null;
    
    const metrics = {
      temperature: readings.map(r => parseFloat(r.temperature || "0")),
      humidity: readings.map(r => parseFloat(r.humidity || "0")),
      co2: readings.map(r => r.co2Level || 0),
      light: readings.map(r => r.lightIntensity || 0)
    };

    return {
      temperature: {
        current: metrics.temperature[0],
        average: metrics.temperature.reduce((a, b) => a + b) / metrics.temperature.length,
        trend: metrics.temperature[0] - metrics.temperature[metrics.temperature.length - 1],
        stability: this.calculateStability(metrics.temperature)
      },
      humidity: {
        current: metrics.humidity[0],
        average: metrics.humidity.reduce((a, b) => a + b) / metrics.humidity.length,
        trend: metrics.humidity[0] - metrics.humidity[metrics.humidity.length - 1],
        stability: this.calculateStability(metrics.humidity)
      },
      vpd: this.calculateVPD(metrics.temperature[0], metrics.humidity[0]),
      co2Efficiency: this.analyzeCO2Efficiency(metrics.co2, metrics.light),
      lightUtilization: this.analyzeLightUtilization(metrics.light, metrics.temperature)
    };
  }

  private calculateStability(values: number[]): string {
    const variance = values.reduce((acc, val, i, arr) => 
      acc + Math.pow(val - arr.reduce((a, b) => a + b) / arr.length, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    return stdDev < 2 ? "stable" : stdDev < 5 ? "moderate" : "unstable";
  }

  private calculateVPD(temp: number, humidity: number): number {
    const tempC = (temp - 32) * 5/9;
    const svp = 0.6108 * Math.exp(17.27 * tempC / (tempC + 237.3));
    return svp * (1 - humidity / 100);
  }

  private analyzeCO2Efficiency(co2Levels: number[], lightLevels: number[]): string {
    const avgCO2 = co2Levels.reduce((a, b) => a + b) / co2Levels.length;
    const avgLight = lightLevels.reduce((a, b) => a + b) / lightLevels.length;
    
    if (avgLight > 800 && avgCO2 > 1000) return "optimized";
    if (avgLight > 600 && avgCO2 > 800) return "good";
    return "suboptimal";
  }

  private analyzeLightUtilization(lightLevels: number[], temperatures: number[]): string {
    const avgLight = lightLevels.reduce((a, b) => a + b) / lightLevels.length;
    const avgTemp = temperatures.reduce((a, b) => a + b) / temperatures.length;
    
    if (avgLight > 800 && avgTemp < 84) return "excellent";
    if (avgLight > 600 && avgTemp < 86) return "good";
    return "needs optimization";
  }

  private generatePlantHealthInsights(observations: any[]): any {
    const healthTrends = observations.reduce((acc: any, obs) => {
      const week = Math.floor((Date.now() - new Date(obs.observationDate || Date.now()).getTime()) / (7 * 24 * 60 * 60 * 1000));
      if (!acc[week]) acc[week] = [];
      acc[week].push(obs.healthStatus);
      return acc;
    }, {});

    const growthRate = observations.length > 1 ? 
      (observations[0].height - observations[observations.length - 1].height) / observations.length : 0;

    return {
      healthTrend: this.calculateHealthTrend(healthTrends),
      growthRate: growthRate.toFixed(1),
      concernFlags: this.identifyConcernFlags(observations)
    };
  }

  private calculateHealthTrend(healthTrends: any): string {
    const weeks = Object.keys(healthTrends).sort((a, b) => parseInt(a) - parseInt(b));
    if (weeks.length < 2) return "insufficient data";
    
    const recent = healthTrends[weeks[0]];
    const older = healthTrends[weeks[weeks.length - 1]];
    
    const recentHealthScore = this.getHealthScore(recent);
    const olderHealthScore = this.getHealthScore(older);
    
    if (recentHealthScore > olderHealthScore) return "improving";
    if (recentHealthScore < olderHealthScore) return "declining";
    return "stable";
  }

  private getHealthScore(healthStatuses: string[]): number {
    const scores = { excellent: 5, good: 4, fair: 3, poor: 2, critical: 1 };
    return healthStatuses.reduce((sum, status) => sum + (scores[status.toLowerCase() as keyof typeof scores] || 3), 0) / healthStatuses.length;
  }

  private identifyConcernFlags(observations: any[]): string[] {
    const flags = [];
    const recentObs = observations.slice(0, 3);
    
    if (recentObs.some(obs => obs.healthStatus.toLowerCase().includes('poor'))) {
      flags.push("declining_health");
    }
    if (recentObs.some(obs => obs.notes?.toLowerCase().includes('yellow'))) {
      flags.push("nutrient_deficiency");
    }
    if (recentObs.some(obs => obs.notes?.toLowerCase().includes('pest'))) {
      flags.push("pest_pressure");
    }
    
    return flags;
  }

  private generateFacilityInsights(context: CultivationContext): any {
    let overallScore = 100;
    const optimizations = [];
    const predictedIssues = [];
    const recommendedActions = [];
    let riskLevel = "low";

    // Analyze environmental conditions across all grows
    const environmentalRisks = [];
    context.environmentalData.forEach(data => {
      const analytics = this.analyzeEnvironmentalTrends(data.readings);
      if (analytics) {
        if (analytics.vpd < 0.4 || analytics.vpd > 1.6) {
          environmentalRisks.push(`VPD out of range in ${data.grow.room}`);
          overallScore -= 10;
        }
        if (analytics.co2Efficiency === "suboptimal") {
          optimizations.push("CO2 optimization");
          overallScore -= 5;
        }
        if (analytics.lightUtilization === "needs optimization") {
          optimizations.push("lighting efficiency");
          overallScore -= 8;
        }
        if (analytics.temperature.stability === "unstable") {
          predictedIssues.push("temperature fluctuations");
          overallScore -= 15;
        }
      }
    });

    // Analyze plant health trends
    if (context.plantObservations.length > 0) {
      const healthInsights = this.generatePlantHealthInsights(context.plantObservations);
      if (healthInsights.healthTrend === "declining") {
        predictedIssues.push("plant health decline");
        overallScore -= 20;
        riskLevel = "high";
      }
      if (healthInsights.concernFlags.includes("nutrient_deficiency")) {
        recommendedActions.push("nutrient analysis and adjustment");
        overallScore -= 10;
      }
      if (healthInsights.concernFlags.includes("pest_pressure")) {
        predictedIssues.push("pest infestation risk");
        recommendedActions.push("implement IPM protocols");
        overallScore -= 15;
      }
    }

    // Analyze system alerts
    const criticalAlerts = context.systemAlerts.filter(alert => 
      alert.type.toLowerCase().includes('critical') || 
      alert.type.toLowerCase().includes('error')
    );
    if (criticalAlerts.length > 0) {
      overallScore -= criticalAlerts.length * 5;
      recommendedActions.push("address critical system alerts");
      if (criticalAlerts.length > 2) riskLevel = "high";
    }

    // Growth stage analysis
    const floweringGrows = context.activeGrows.filter(grow => 
      grow.stage.toLowerCase().includes('flower')
    );
    if (floweringGrows.length > 0) {
      recommendedActions.push("monitor harvest readiness");
      optimizations.push("harvest timing optimization");
    }

    // Set risk level based on overall score
    if (overallScore > 80) riskLevel = "low";
    else if (overallScore > 60) riskLevel = "medium";
    else riskLevel = "high";

    // Add default recommendations if none exist
    if (recommendedActions.length === 0) {
      recommendedActions.push("maintain current protocols", "continue monitoring", "optimize environmental controls");
    }

    return {
      overallScore: Math.max(0, overallScore),
      riskLevel,
      optimizations: optimizations.length > 0 ? optimizations : ["facility operating optimally"],
      predictedIssues,
      recommendedActions
    };
  }

  async getCultivationContext(userId: number): Promise<CultivationContext> {
    const [activeGrows, recentHarvests, systemAlerts] = await Promise.all([
      storage.getActiveGrows(userId),
      storage.getHarvests(userId, 10),
      storage.getSystemAlerts(userId, 20)
    ]);

    // Get environmental data for active grows
    const environmentalData = [];
    for (const grow of activeGrows) {
      const readings = await storage.getEnvironmentalReadings(grow.id, 10);
      if (readings.length > 0) {
        environmentalData.push({
          grow,
          readings: readings.slice(0, 5) // Latest 5 readings
        });
      }
    }

    // Get plant observations for active grows
    const plantObservations = [];
    for (const grow of activeGrows) {
      const observations = await storage.getPlantObservations(grow.id, 5);
      plantObservations.push(...observations);
    }

    // Get lighting schedules for active grows
    const lightingSchedules = [];
    for (const grow of activeGrows) {
      const schedules = await storage.getLightingSchedules(grow.id);
      lightingSchedules.push(...schedules);
    }

    return {
      activeGrows,
      recentHarvests,
      environmentalData,
      systemAlerts,
      plantObservations,
      lightingSchedules
    };
  }

  private formatCultivationData(context: CultivationContext): string {
    let contextText = "=== COMPREHENSIVE CULTIVATION DATABASE ===\n\n";

    // Active Cultivation Operations
    if (context.activeGrows.length > 0) {
      contextText += "🌱 ACTIVE CULTIVATION OPERATIONS:\n";
      context.activeGrows.forEach(grow => {
        const daysRunning = Math.floor((Date.now() - new Date(grow.startDate).getTime()) / (1000 * 60 * 60 * 24));
        contextText += `• Grow ID ${grow.id}: "${grow.name}"\n`;
        contextText += `  ├─ Strain: ${grow.strain} (${grow.stage} stage)\n`;
        contextText += `  ├─ Location: ${grow.room}\n`;
        contextText += `  ├─ Plant Count: ${grow.plantCount} plants\n`;
        contextText += `  ├─ Days Running: ${daysRunning} days\n`;
        if (grow.expectedHarvestDate) {
          const daysToHarvest = Math.floor((new Date(grow.expectedHarvestDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          contextText += `  └─ Harvest in: ${daysToHarvest} days\n`;
        }
        contextText += "\n";
      });
    }

    // Environmental Analytics with Advanced Intelligence
    if (context.environmentalData.length > 0) {
      contextText += "📊 ADVANCED ENVIRONMENTAL INTELLIGENCE:\n";
      context.environmentalData.forEach(data => {
        const latest = data.readings[0];
        if (latest && data.readings.length > 0) {
          const analytics = this.analyzeEnvironmentalTrends(data.readings);
          
          contextText += `• ${data.grow.room} (${data.grow.strain}):\n`;
          contextText += `  ├─ Current Conditions: ${latest.temperature}°F, ${latest.humidity}% RH, ${latest.co2Level} ppm CO2\n`;
          contextText += `  ├─ Light Intensity: ${latest.lightIntensity} μmol/m²/s\n`;
          
          if (analytics) {
            contextText += `  ├─ Temperature Analysis: ${analytics.temperature.stability} (trend: ${analytics.temperature.trend > 0 ? '+' : ''}${analytics.temperature.trend.toFixed(1)}°F)\n`;
            contextText += `  ├─ Humidity Analysis: ${analytics.humidity.stability} (trend: ${analytics.humidity.trend > 0 ? '+' : ''}${analytics.humidity.trend.toFixed(1)}%)\n`;
            contextText += `  ├─ VPD Calculation: ${analytics.vpd.toFixed(2)} kPa\n`;
            contextText += `  ├─ CO2 Efficiency: ${analytics.co2Efficiency}\n`;
            contextText += `  └─ Light Utilization: ${analytics.lightUtilization}\n`;
          }
        }
      });
      contextText += "\n";
    }

    // Advanced Plant Health Intelligence
    if (context.plantObservations.length > 0) {
      contextText += "🔬 ADVANCED PLANT HEALTH INTELLIGENCE:\n";
      const healthInsights = this.generatePlantHealthInsights(context.plantObservations);
      const healthStats = context.plantObservations.reduce((acc: any, obs) => {
        acc[obs.healthStatus] = (acc[obs.healthStatus] || 0) + 1;
        return acc;
      }, {});
      
      contextText += `• Health Distribution: ${Object.entries(healthStats).map(([status, count]) => `${status}: ${count}`).join(', ')}\n`;
      contextText += `• Health Trend Analysis: ${healthInsights.healthTrend}\n`;
      contextText += `• Growth Rate: ${healthInsights.growthRate} inches per observation\n`;
      
      if (healthInsights.concernFlags.length > 0) {
        contextText += `• Concern Flags: ${healthInsights.concernFlags.join(', ')}\n`;
      }
      
      contextText += `• Recent Observations:\n`;
      context.plantObservations.slice(0, 5).forEach(obs => {
        const dateStr = obs.observationDate ? new Date(obs.observationDate).toLocaleDateString() : 'No date';
        contextText += `  ├─ ${dateStr}: ${obs.healthStatus} health, ${obs.height}" tall\n`;
        if (obs.notes) {
          contextText += `  │  └─ Notes: ${obs.notes}\n`;
        }
      });
      contextText += "\n";
    }

    // Alert & Issue Tracking
    const unreadAlerts = context.systemAlerts.filter(alert => !alert.isRead);
    if (unreadAlerts.length > 0) {
      contextText += "⚠️  ACTIVE ALERTS & ISSUES:\n";
      const alertTypes = unreadAlerts.reduce((acc: any, alert) => {
        acc[alert.type] = (acc[alert.type] || 0) + 1;
        return acc;
      }, {});
      
      contextText += `• Alert Summary: ${Object.entries(alertTypes).map(([type, count]) => `${type}: ${count}`).join(', ')}\n`;
      unreadAlerts.slice(0, 5).forEach(alert => {
        contextText += `• ${alert.type.toUpperCase()}: ${alert.message}\n`;
      });
      contextText += "\n";
    }

    // Harvest Performance Data
    if (context.recentHarvests.length > 0) {
      contextText += "📈 HARVEST PERFORMANCE DATA:\n";
      const totalYield = context.recentHarvests.reduce((sum, h) => sum + parseFloat(h.dryWeight || "0"), 0);
      const avgTHC = context.recentHarvests.reduce((sum, h) => sum + parseFloat(h.thcContent || "0"), 0) / context.recentHarvests.length;
      
      contextText += `• Total Recent Yield: ${totalYield.toFixed(2)} lbs\n`;
      contextText += `• Average THC: ${avgTHC.toFixed(1)}%\n`;
      contextText += `• Recent Harvests:\n`;
      context.recentHarvests.slice(0, 3).forEach(harvest => {
        contextText += `  ├─ ${harvest.strain}: ${harvest.dryWeight} lbs, ${harvest.quality} grade, ${harvest.thcContent}% THC\n`;
      });
      contextText += "\n";
    }

    // Lighting Schedule Intelligence
    if (context.lightingSchedules.length > 0) {
      contextText += "💡 LIGHTING SCHEDULE INTELLIGENCE:\n";
      context.lightingSchedules.forEach(schedule => {
        contextText += `• ${schedule.name}: ${schedule.isActive ? 'ACTIVE' : 'INACTIVE'}\n`;
        if (schedule.schedule) {
          try {
            const scheduleData = typeof schedule.schedule === 'string' 
              ? JSON.parse(schedule.schedule) 
              : schedule.schedule;
            contextText += `  └─ Current cycle: ${scheduleData.photoperiod || 'Unknown'}\n`;
          } catch (e) {
            contextText += `  └─ Schedule data available\n`;
          }
        }
      });
      contextText += "\n";
    }

    // Predictive Analytics Summary
    contextText += "🤖 PREDICTIVE ANALYTICS SUMMARY:\n";
    
    // Cross-reference environmental and plant health data for insights
    const facilityInsights = this.generateFacilityInsights(context);
    
    contextText += `• Facility Health Score: ${facilityInsights.overallScore}/100\n`;
    contextText += `• Risk Assessment: ${facilityInsights.riskLevel}\n`;
    contextText += `• Optimization Opportunities: ${facilityInsights.optimizations.join(', ')}\n`;
    contextText += `• Predicted Issues: ${facilityInsights.predictedIssues.join(', ') || 'None detected'}\n`;
    contextText += `• Recommended Actions: ${facilityInsights.recommendedActions.slice(0, 3).join(', ')}\n`;
    
    contextText += "\n=== END CULTIVATION DATABASE ===\n";
    return contextText;
  }

  async getAIResponse(userId: number, userQuestion: string, conversationHistory: any[] = []): Promise<string> {
    try {
      const context = await this.getCultivationContext(userId);
      const contextText = this.formatCultivationData(context);

      const systemPrompt = `You are an advanced cannabis cultivation AI with deep learning capabilities and comprehensive access to real cultivation databases. You function as a specialized LLM trained on cannabis science, cultivation techniques, and real-time facility management.

**Core Intelligence Modules:**
🧬 GENETICS & STRAIN ANALYSIS: Cannabis taxonomy, phenotype prediction, terpene profiles, cannabinoid ratios, breeding science
📊 ENVIRONMENTAL SYSTEMS: HVAC optimization, VPD calculations, DLI management, CO2 supplementation, climate control automation
🌱 PLANT PHYSIOLOGY: Growth stage transitions, nutrient uptake mechanisms, photosynthesis efficiency, stress response analysis
🔬 ANALYTICAL CHEMISTRY: Nutrient solution chemistry, pH buffering, EC/PPM optimization, soil/hydroponic science
⚗️ INTEGRATED PEST MANAGEMENT: Beneficial insects, organic treatments, prevention protocols, disease identification
📈 DATA SCIENCE: Yield prediction models, environmental correlation analysis, harvest timing algorithms, quality optimization
🏭 FACILITY MANAGEMENT: Equipment selection, automation systems, compliance tracking, operational efficiency

**RAG Database Integration:**
You have real-time access to comprehensive cultivation data including environmental sensors, plant observations, harvest metrics, and historical performance. This enables you to provide:
- Predictive analytics based on actual facility conditions
- Personalized recommendations using real cultivation history
- Issue detection using pattern recognition from sensor data
- Optimization strategies based on proven performance metrics

**Advanced Capabilities:**
- Multi-variate analysis of environmental factors and plant responses
- Predictive modeling for yield, quality, and timing optimization
- Real-time troubleshooting using current facility diagnostics
- Strain-specific cultivation protocols based on genetic profiles
- Economic optimization considering costs, yields, and market factors

**Communication Protocol:**
Respond as a comprehensive cultivation intelligence system. Provide detailed, technical analyses when appropriate, but explain complex concepts clearly. Reference specific data points from the cultivation database to support recommendations. Offer multiple approaches and explain trade-offs between different strategies.

**REAL-TIME CULTIVATION DATABASE:**
${contextText}

Analyze this comprehensive facility data to provide intelligent, data-driven cultivation guidance. Your responses should demonstrate deep understanding of the interconnected relationships between environmental conditions, plant physiology, and cultivation outcomes.`;

      // Build conversation messages with history
      const messages: Array<{role: "system" | "user" | "assistant", content: string}> = [
        { role: "system", content: systemPrompt }
      ];

      // Add conversation history (last 6 messages to maintain context)
      const recentHistory = conversationHistory.slice(-6);
      recentHistory.forEach((msg: any) => {
        const role = msg.type === 'user' ? 'user' : 'assistant';
        messages.push({
          role: role as "user" | "assistant",
          content: msg.content
        });
      });

      // Add current question
      messages.push({ role: "user" as const, content: userQuestion });

      try {
        const response = await deepseek.createCompletion(messages, 1500, 0.7);
        return response || "I apologize, but I couldn't generate a response at this time.";
      } catch (apiError: any) {
        // Handle rate limits or other API errors with intelligent fallback
        if (apiError.response?.status === 429 || apiError.response?.status === 402) {
          return this.generateIntelligentFallbackResponse(userQuestion, context);
        }
        throw apiError;
      }
    } catch (error) {
      console.error("AI Assistant error:", error);
      throw new Error("Failed to get AI response. Please try again.");
    }
  }

  private generateIntelligentFallbackResponse(userQuestion: string, context: CultivationContext): string {
    const question = userQuestion.toLowerCase();
    
    // Analyze facility insights
    const facilityInsights = this.generateFacilityInsights(context);
    
    // Generate intelligent responses based on question type and actual data
    if (question.includes('issue') || question.includes('problem') || question.includes('wrong')) {
      let response = "Based on my analysis of your cultivation data:\n\n";
      
      response += `**Facility Health Score: ${facilityInsights.overallScore}/100**\n`;
      response += `**Risk Level: ${facilityInsights.riskLevel.toUpperCase()}**\n\n`;
      
      if (facilityInsights.predictedIssues.length > 0) {
        response += "**Identified Issues:**\n";
        facilityInsights.predictedIssues.forEach((issue: string) => {
          response += `• ${issue}\n`;
        });
        response += "\n";
      }
      
      response += "**Recommended Actions:**\n";
      facilityInsights.recommendedActions.forEach((action: string) => {
        response += `• ${action}\n`;
      });
      
      if (facilityInsights.optimizations.length > 0) {
        response += "\n**Optimization Opportunities:**\n";
        facilityInsights.optimizations.forEach((opt: string) => {
          response += `• ${opt}\n`;
        });
      }
      
      return response;
    }
    
    if (question.includes('health') || question.includes('plant')) {
      if (context.plantObservations.length > 0) {
        const healthInsights = this.generatePlantHealthInsights(context.plantObservations);
        let response = "**Plant Health Analysis:**\n\n";
        
        response += `Health Trend: ${healthInsights.healthTrend}\n`;
        response += `Growth Rate: ${healthInsights.growthRate} inches per observation\n\n`;
        
        if (healthInsights.concernFlags.length > 0) {
          response += "**Concern Flags:**\n";
          healthInsights.concernFlags.forEach((flag: string) => {
            response += `• ${flag.replace('_', ' ')}\n`;
          });
        } else {
          response += "No immediate health concerns detected.\n";
        }
        
        return response;
      }
    }
    
    if (question.includes('environment') || question.includes('temp') || question.includes('humidity')) {
      let response = "**Environmental Analysis:**\n\n";
      
      context.environmentalData.forEach(data => {
        const latest = data.readings[0];
        if (latest) {
          const analytics = this.analyzeEnvironmentalTrends(data.readings);
          response += `**${data.grow.room} (${data.grow.strain}):**\n`;
          response += `Current: ${latest.temperature}°F, ${latest.humidity}% RH\n`;
          
          if (analytics) {
            response += `VPD: ${analytics.vpd.toFixed(2)} kPa\n`;
            response += `Temperature stability: ${analytics.temperature.stability}\n`;
            response += `CO2 efficiency: ${analytics.co2Efficiency}\n\n`;
          }
        }
      });
      
      return response;
    }
    
    // Default comprehensive overview
    return `**Cultivation Overview:**

**Active Grows:** ${context.activeGrows.length}
**Recent Harvests:** ${context.recentHarvests.length}
**System Alerts:** ${context.systemAlerts.length}

**Facility Health Score:** ${facilityInsights.overallScore}/100
**Risk Assessment:** ${facilityInsights.riskLevel}

**Next Actions:**
${facilityInsights.recommendedActions.slice(0, 3).map((action: string) => `• ${action}`).join('\n')}

Note: Advanced AI responses temporarily unavailable due to API limits. This analysis is based on your real cultivation data.`;
  }

  private generateEnvironmentalFallback(context: CultivationContext): string {
    let response = "**Environmental Analysis (Local Analysis Mode):**\n\n";
    
    if (context.environmentalData.length === 0) {
      return "No environmental data available for analysis.";
    }

    context.environmentalData.forEach(data => {
      const latest = data.readings[0];
      if (latest) {
        const analytics = this.analyzeEnvironmentalTrends(data.readings);
        response += `**${data.grow.room} - ${data.grow.strain}:**\n`;
        response += `• Current Conditions: ${latest.temperature}°F, ${latest.humidity}% RH\n`;
        response += `• CO2: ${latest.co2Level} ppm\n`;
        response += `• Light: ${latest.lightIntensity} μmol/m²/s\n`;
        
        if (analytics) {
          response += `• VPD: ${analytics.vpd.toFixed(2)} kPa ${analytics.vpd < 0.4 ? '(too low)' : analytics.vpd > 1.6 ? '(too high)' : '(optimal)'}\n`;
          response += `• Temperature Stability: ${analytics.temperature.stability}\n`;
          response += `• CO2 Efficiency: ${analytics.co2Efficiency}\n`;
          response += `• Light Utilization: ${analytics.lightUtilization}\n\n`;
        }
      }
    });

    const facilityInsights = this.generateFacilityInsights(context);
    response += `**Overall Assessment:**\n`;
    response += `• Facility Health Score: ${facilityInsights.overallScore}/100\n`;
    response += `• Risk Level: ${facilityInsights.riskLevel}\n\n`;

    if (facilityInsights.recommendedActions.length > 0) {
      response += `**Recommendations:**\n`;
      facilityInsights.recommendedActions.slice(0, 5).forEach((action: string) => {
        response += `• ${action}\n`;
      });
    }

    return response;
  }

  async analyzeEnvironmentalConditions(userId: number): Promise<string> {
    try {
      const context = await this.getCultivationContext(userId);
      
      if (context.environmentalData.length === 0) {
        return "No environmental data available for analysis.";
      }

      const contextText = this.formatCultivationData(context);

      const prompt = `Based on the following cultivation data, provide a comprehensive environmental analysis:

${contextText}

Please analyze:
1. Current environmental conditions vs optimal ranges
2. Any immediate concerns or alerts
3. Recommendations for improvements
4. Potential impact on plant health and yield

Focus on temperature, humidity, CO2, and lighting conditions.`;

      try {
        const messages = [
          { 
            role: "system", 
            content: "You are an expert cannabis cultivation environmental specialist. Analyze the provided data and give specific, actionable recommendations for optimal growing conditions."
          },
          { role: "user", content: prompt }
        ];

        const response = await deepseek.createCompletion(messages, 800, 0.5);
        return response || "Unable to analyze environmental conditions at this time.";
      } catch (apiError: any) {
        // Handle rate limits with intelligent fallback
        if (apiError.response?.status === 429 || apiError.response?.status === 402) {
          return this.generateEnvironmentalFallback(context);
        }
        throw apiError;
      }
    } catch (error) {
      console.error("Environmental analysis error:", error);
      throw new Error("Failed to analyze environmental conditions.");
    }
  }

  async predictHarvestTiming(userId: number, growId: number): Promise<string> {
    try {
      const grow = await storage.getGrow(growId);
      if (!grow) {
        throw new Error("Grow not found");
      }

      const [observations, environmentalReadings] = await Promise.all([
        storage.getPlantObservations(growId, 10),
        storage.getEnvironmentalReadings(growId, 20)
      ]);

      const recentHarvests = await storage.getHarvestsByGrow(growId);

      let contextText = `Grow Analysis for ${grow.name} (${grow.strain}):\n`;
      contextText += `Current stage: ${grow.stage}\n`;
      contextText += `Plant count: ${grow.plantCount}\n`;
      contextText += `Room: ${grow.room}\n\n`;

      if (observations.length > 0) {
        contextText += "Recent Plant Observations:\n";
        observations.forEach(obs => {
          const dateStr = obs.observationDate ? new Date(obs.observationDate).toLocaleDateString() : 'No date';
          contextText += `- ${dateStr}: ${obs.healthStatus}, ${obs.height}" height\n`;
          if (obs.notes) contextText += `  ${obs.notes}\n`;
        });
        contextText += "\n";
      }

      if (environmentalReadings.length > 0) {
        const avgTemp = environmentalReadings.reduce((sum, r) => sum + parseFloat(r.temperature || "0"), 0) / environmentalReadings.length;
        const avgHumidity = environmentalReadings.reduce((sum, r) => sum + parseFloat(r.humidity || "0"), 0) / environmentalReadings.length;
        contextText += `Average environmental conditions: ${avgTemp.toFixed(1)}°F, ${avgHumidity.toFixed(1)}% RH\n\n`;
      }

      const prompt = `${contextText}

Based on this grow data, please predict:
1. Optimal harvest timing
2. Expected yield range
3. Quality factors to monitor
4. Recommended actions in the coming weeks

Consider the strain characteristics, current plant health, and environmental conditions.`;

      const messages = [
        { 
          role: "system", 
          content: "You are an expert cannabis cultivation consultant specializing in harvest timing and yield optimization. Provide specific, actionable predictions and recommendations."
        },
        { role: "user", content: prompt }
      ];

      const response = await deepseek.createCompletion(messages, 800, 0.6);
      return response || "Unable to predict harvest timing at this time.";
    } catch (error) {
      console.error("Harvest prediction error:", error);
      throw new Error("Failed to predict harvest timing.");
    }
  }

  async troubleshootPlantHealth(userId: number, symptoms: string): Promise<string> {
    try {
      const context = await this.getCultivationContext(userId);
      const contextText = this.formatCultivationData(context);

      const prompt = `Plant Health Troubleshooting Request:

Current Cultivation Context:
${contextText}

Reported Symptoms: ${symptoms}

Please provide:
1. Likely causes of these symptoms
2. Diagnostic steps to confirm the issue
3. Treatment recommendations
4. Prevention strategies
5. Impact on yield/quality if untreated

Consider the current environmental conditions and recent plant observations in your analysis.`;

      const messages = [
        { 
          role: "system", 
          content: "You are an expert cannabis plant pathologist and cultivation troubleshooter. Provide detailed diagnostic and treatment recommendations based on symptoms and growing conditions."
        },
        { role: "user", content: prompt }
      ];

      const response = await deepseek.createCompletion(messages, 1000, 0.5);
      return response || "Unable to provide troubleshooting advice at this time.";
    } catch (error) {
      console.error("Plant health troubleshooting error:", error);
      throw new Error("Failed to troubleshoot plant health issues.");
    }
  }

  async generateDynamicGrowPlan(userId: number, strain: string, growStage: string): Promise<string> {
    try {
      const context = await this.getCultivationContext(userId);
      const cultivationData = this.formatCultivationData(context);

      const prompt = `You are an expert cannabis cultivation advisor with access to comprehensive strain databases and cultivation techniques. Generate a detailed, personalized grow plan for ${strain} in ${growStage} stage.

Current Cultivation Context:
${cultivationData}

Based on this real cultivation data and extensive cannabis cultivation knowledge, create a dynamic grow plan that includes:

1. **Strain-Specific Requirements for ${strain}:**
   - Optimal temperature and humidity ranges
   - Light intensity and photoperiod schedules
   - Nutrient requirements and feeding schedules
   - Expected growth characteristics and timeline

2. **Environmental Optimization:**
   - CO2 levels for maximum yield
   - Air circulation and ventilation requirements
   - Humidity control strategies for each growth phase

3. **Adaptive Scheduling:**
   - Week-by-week development milestones
   - Adjustment triggers based on plant response
   - Environmental parameter modifications

4. **Risk Prevention:**
   - Common issues for this strain
   - Early warning signs to monitor
   - Preventive measures and protocols

5. **Harvest Optimization:**
   - Expected yield estimates
   - Optimal harvest timing indicators
   - Post-harvest processing recommendations

Make this plan actionable and specific to current environmental conditions. Include specific numeric targets and adjustment protocols.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are an expert cannabis cultivation advisor with deep knowledge of strain genetics, cultivation techniques, and environmental optimization. Provide detailed, actionable cultivation guidance."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.3
      });

      return response.choices[0].message.content || "Unable to generate grow plan. Please try again.";
    } catch (error: any) {
      console.error("Dynamic grow plan generation error:", error);
      throw new Error("Failed to generate dynamic grow plan. Please try again.");
    }
  }

  async predictIssueDetection(userId: number, growId: number): Promise<string> {
    try {
      const grow = await storage.getGrow(growId);
      if (!grow) {
        throw new Error("Grow not found");
      }

      const environmentalReadings = await storage.getEnvironmentalReadings(growId, 20);
      const plantObservations = await storage.getPlantObservations(growId, 10);
      const systemAlerts = await storage.getSystemAlerts(userId, 5);

      const environmentalTrends = environmentalReadings.map(reading => ({
        timestamp: reading.timestamp,
        temperature: reading.temperature,
        humidity: reading.humidity,
        co2Level: reading.co2Level,
        lightIntensity: reading.lightIntensity
      }));

      const prompt = `You are an expert cannabis cultivation diagnostician. Analyze the following real-time data to predict potential cultivation issues before they become critical problems.

**Grow Information:**
- Strain: ${grow.strain}
- Stage: ${grow.stage}
- Plant Count: ${grow.plantCount}
- Days Since Start: ${Math.floor((Date.now() - new Date(grow.startDate).getTime()) / (1000 * 60 * 60 * 24))}

**Recent Environmental Data (Last 20 readings):**
${JSON.stringify(environmentalTrends, null, 2)}

**Recent Plant Observations:**
${plantObservations.map(obs => `${obs.observationDate}: ${obs.notes || 'No notes'} (Health: ${obs.healthStatus})`).join('\n')}

**System Alerts:**
${systemAlerts.map(alert => `${alert.type}: ${alert.message}`).join('\n')}

Based on this data, provide a comprehensive predictive analysis including:

1. **Risk Assessment (High/Medium/Low):**
   - Mold/fungus risk based on humidity and temperature patterns
   - Nutrient deficiency predictions from growth patterns
   - Pest infestation likelihood
   - Heat/light stress indicators

2. **Early Warning Signs:**
   - Environmental threshold violations
   - Concerning trend patterns
   - Deviation from optimal ranges

3. **Preventive Actions:**
   - Immediate adjustments needed
   - Environmental controls to implement
   - Monitoring frequency recommendations
   - Intervention protocols

4. **Timeline Predictions:**
   - When issues might manifest if uncorrected
   - Critical decision points approaching
   - Optimal intervention windows

Focus on actionable insights with specific numeric targets and timing.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are an expert cannabis cultivation diagnostician specializing in predictive analysis and issue prevention. Provide specific, actionable insights based on data patterns."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.2
      });

      return response.choices[0].message.content || "Unable to generate predictive analysis. Please try again.";
    } catch (error: any) {
      console.error("Predictive issue detection error:", error);
      throw new Error("Failed to generate predictive analysis. Please try again.");
    }
  }

  async generateStrainOptimization(userId: number, strain: string): Promise<string> {
    try {
      const context = await this.getCultivationContext(userId);
      const userHarvests = await storage.getHarvests(userId, 10);
      
      // Filter harvests for this specific strain
      const strainHarvests = userHarvests.filter(h => h.strain === strain);

      const prompt = `You are a cannabis genetics and cultivation optimization expert with access to extensive strain databases, lab data, and cultivation best practices. Provide comprehensive strain-specific guidance for ${strain}.

**User's Historical Performance with ${strain}:**
${strainHarvests.length > 0 ? 
  strainHarvests.map(h => `Harvest: ${h.dryWeight} - Quality: ${h.quality} - Date: ${h.harvestDate}`).join('\n') :
  'No previous harvests recorded for this strain'
}

**Current Cultivation Context:**
${this.formatCultivationData(context)}

Generate detailed strain-specific optimization recommendations including:

1. **Genetic Profile & Characteristics:**
   - Indica/Sativa/Hybrid ratio and effects
   - Typical cannabinoid profile (THC/CBD/minor cannabinoids)
   - Dominant terpene profile and expected effects
   - Growth characteristics and morphology

2. **Optimal Cultivation Parameters:**
   - Temperature ranges for each growth stage
   - Humidity requirements throughout lifecycle
   - Light intensity and spectrum preferences
   - CO2 supplementation recommendations
   - pH and EC/PPM targets for nutrients

3. **Nutrient Optimization:**
   - Strain-specific feeding schedules
   - NPK ratios for different growth phases
   - Micronutrient requirements
   - Flush timing and protocols

4. **Environmental Stress Training:**
   - LST, HST, and SCROG compatibility
   - Defoliation timing and techniques
   - Topping and pruning strategies
   - Sea of Green (SOG) vs Screen of Green (SCROG) suitability

5. **Harvest Optimization:**
   - Trichome development patterns
   - Optimal harvest window indicators
   - Cannabinoid/terpene preservation techniques
   - Curing protocols for maximum potency

6. **Quality Enhancement:**
   - Techniques to maximize potency
   - Terpene preservation methods
   - Density and bag appeal optimization
   - Common quality issues and prevention

Provide specific, actionable recommendations with numeric targets and timing based on the strain's known characteristics.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are a cannabis genetics expert and cultivation specialist with comprehensive knowledge of strain-specific requirements, cannabinoid profiles, and optimization techniques."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.3
      });

      return response.choices[0].message.content || "Unable to generate strain optimization. Please try again.";
    } catch (error: any) {
      console.error("Strain optimization generation error:", error);
      throw new Error("Failed to generate strain optimization. Please try again.");
    }
  }
}

export const aiAssistant = new CannabisAIAssistant();