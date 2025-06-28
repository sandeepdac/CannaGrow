import OpenAI from "openai";
import { storage } from "./storage";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface CultivationContext {
  activeGrows: any[];
  recentHarvests: any[];
  environmentalData: any[];
  systemAlerts: any[];
  plantObservations: any[];
  lightingSchedules: any[];
}

export class CannabisAIAssistant {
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
    let contextText = "Current Cultivation Data:\n\n";

    // Active Grows
    if (context.activeGrows.length > 0) {
      contextText += "Active Grows:\n";
      context.activeGrows.forEach(grow => {
        contextText += `- ${grow.name} (${grow.strain}): ${grow.stage} stage, ${grow.plantCount} plants in ${grow.room}\n`;
        if (grow.expectedHarvestDate) {
          contextText += `  Expected harvest: ${new Date(grow.expectedHarvestDate).toLocaleDateString()}\n`;
        }
      });
      contextText += "\n";
    }

    // Environmental Conditions
    if (context.environmentalData.length > 0) {
      contextText += "Current Environmental Conditions:\n";
      context.environmentalData.forEach(data => {
        const latest = data.readings[0];
        if (latest) {
          contextText += `- ${data.grow.room}: ${latest.temperature}°F, ${latest.humidity}% RH, ${latest.co2Level} ppm CO2, ${latest.lightIntensity} μmol light\n`;
        }
      });
      contextText += "\n";
    }

    // Recent Plant Observations
    if (context.plantObservations.length > 0) {
      contextText += "Recent Plant Health Observations:\n";
      context.plantObservations.slice(0, 5).forEach(obs => {
        contextText += `- ${new Date(obs.observationDate).toLocaleDateString()}: ${obs.healthStatus} health, ${obs.height}" tall\n`;
        if (obs.notes) {
          contextText += `  Notes: ${obs.notes}\n`;
        }
      });
      contextText += "\n";
    }

    // System Alerts
    const unreadAlerts = context.systemAlerts.filter(alert => !alert.isRead);
    if (unreadAlerts.length > 0) {
      contextText += "Active System Alerts:\n";
      unreadAlerts.slice(0, 5).forEach(alert => {
        contextText += `- ${alert.type.toUpperCase()}: ${alert.message}\n`;
      });
      contextText += "\n";
    }

    // Recent Harvests
    if (context.recentHarvests.length > 0) {
      contextText += "Recent Harvests:\n";
      context.recentHarvests.slice(0, 3).forEach(harvest => {
        contextText += `- ${harvest.strain}: ${harvest.dryWeight} lbs, ${harvest.quality} quality, ${harvest.thcContent}% THC\n`;
      });
      contextText += "\n";
    }

    return contextText;
  }

  async getAIResponse(userId: number, userQuestion: string, conversationHistory: any[] = []): Promise<string> {
    try {
      const context = await this.getCultivationContext(userId);
      const contextText = this.formatCultivationData(context);

      const systemPrompt = `You are an advanced cannabis cultivation AI assistant with comprehensive expertise in:

**Core Knowledge Areas:**
- Cannabis genetics, strain profiles, and breeding techniques
- Environmental control systems (HVAC, lighting, CO2, humidity)
- Plant nutrition science and feeding protocols
- Integrated pest management and disease prevention
- Harvest timing optimization and post-harvest processing
- Equipment selection, setup, and maintenance
- Compliance regulations and safety protocols
- Data analysis and cultivation metrics

**Your Capabilities:**
- Analyze real cultivation data to provide personalized recommendations
- Remember conversation context and build on previous discussions
- Identify patterns in environmental and plant health data
- Predict potential issues before they become problems
- Provide step-by-step troubleshooting guidance
- Calculate optimal timing for all cultivation activities
- Recommend equipment and setup modifications

**Communication Style:**
- Be conversational yet professional, like ChatGPT
- Provide detailed explanations when asked
- Ask clarifying questions when needed
- Reference previous conversation points
- Offer multiple solution approaches when appropriate
- Always base recommendations on actual data provided

**Current Cultivation Context:**
${contextText}

Use this real data to provide specific, actionable advice. Always consider the user's actual growing conditions, not general advice.`;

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

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages,
        max_tokens: 1500,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      });

      return response.choices[0].message.content || "I apologize, but I couldn't generate a response at this time.";
    } catch (error) {
      console.error("AI Assistant error:", error);
      throw new Error("Failed to get AI response. Please try again.");
    }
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

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { 
            role: "system", 
            content: "You are an expert cannabis cultivation environmental specialist. Analyze the provided data and give specific, actionable recommendations for optimal growing conditions."
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 800,
        temperature: 0.5
      });

      return response.choices[0].message.content || "Unable to analyze environmental conditions at this time.";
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

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { 
            role: "system", 
            content: "You are an expert cannabis cultivation consultant specializing in harvest timing and yield optimization. Provide specific, actionable predictions and recommendations."
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 800,
        temperature: 0.6
      });

      return response.choices[0].message.content || "Unable to predict harvest timing at this time.";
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

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { 
            role: "system", 
            content: "You are an expert cannabis plant pathologist and cultivation troubleshooter. Provide detailed diagnostic and treatment recommendations based on symptoms and growing conditions."
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 1000,
        temperature: 0.5
      });

      return response.choices[0].message.content || "Unable to provide troubleshooting advice at this time.";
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