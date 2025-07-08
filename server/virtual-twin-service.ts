import { db } from "./db";
import { virtualTwins, virtualTwinReplications, replicationSimulations, grows, harvests } from "../shared/schema";
import { eq, and, desc, sql, inArray } from "drizzle-orm";

export class VirtualTwinService {
  async getVirtualTwins(accountId: number) {
    return await db
      .select({
        id: virtualTwins.id,
        name: virtualTwins.name,
        strain: virtualTwins.strain,
        description: virtualTwins.description,
        sourceYieldPerSqft: virtualTwins.sourceYieldPerSqft,
        sourceThcContent: virtualTwins.sourceThcContent,
        sourceCostPerGram: virtualTwins.sourceCostPerGram,
        sourceCycleLength: virtualTwins.sourceCycleLength,
        usageCount: virtualTwins.usageCount,
        avgReplicationYield: virtualTwins.avgReplicationYield,
        isActive: virtualTwins.isActive,
        createdAt: virtualTwins.createdAt,
        tags: virtualTwins.tags,
      })
      .from(virtualTwins)
      .where(eq(virtualTwins.accountId, accountId))
      .orderBy(desc(virtualTwins.createdAt));
  }

  async getSuccessfulGrows(accountId: number) {
    // Get grows with high yield and quality metrics from actual harvest data
    const growsWithHarvests = await db
      .select({
        id: grows.id,
        strain: grows.strain,
        room: grows.room,
        stage: grows.stage,
        createdAt: grows.createdAt,
        harvestWetWeight: harvests.wetWeight,
        harvestDryWeight: harvests.dryWeight,
        harvestThc: harvests.thcContent,
        harvestQuality: harvests.quality,
      })
      .from(grows)
      .innerJoin(harvests, eq(grows.id, harvests.growId))
      .where(
        and(
          eq(grows.accountId, accountId),
          inArray(grows.stage, ["harvest", "completed"])
        )
      )
      .orderBy(desc(harvests.thcContent), desc(harvests.dryWeight));

    // Calculate performance metrics and return sorted by performance
    return growsWithHarvests.map(grow => ({
      id: grow.id,
      strain: grow.strain,
      room: grow.room,
      stage: grow.stage,
      createdAt: grow.createdAt,
      yieldPerSqft: Math.round((grow.harvestDryWeight / 400.0) * 10) / 10, // Assuming 400 sqft average room
      thcContent: Math.round(grow.harvestThc * 10) / 10,
      quality: grow.harvestQuality,
      performanceScore: (grow.harvestThc * 0.4) + ((grow.harvestDryWeight / 400.0) * 0.6) // Weighted score
    }))
    .sort((a, b) => b.performanceScore - a.performanceScore); // Best performing first
  }

  async createVirtualTwin(accountId: number, userId: number, data: {
    sourceGrowId: number;
    name: string;
    description?: string;
    tags?: string[];
  }) {
    // Get source grow data
    const sourceGrow = await db
      .select()
      .from(grows)
      .where(and(eq(grows.id, data.sourceGrowId), eq(grows.accountId, accountId)))
      .limit(1);

    if (sourceGrow.length === 0) {
      throw new Error("Source grow not found");
    }

    const grow = sourceGrow[0];

    // Get harvest data
    const harvestData = await db
      .select()
      .from(harvests)
      .where(eq(harvests.growId, data.sourceGrowId))
      .limit(1);

    const harvest = harvestData[0];

    // Calculate metrics (assuming 400 sqft room size)
    const yieldPerSqft = harvest && harvest.wetWeight ? Number(harvest.wetWeight) / 400 : 0;
    const cycleLength = grow.createdAt ? 
      Math.floor((new Date().getTime() - new Date(grow.createdAt).getTime()) / (1000 * 60 * 60 * 24)) : 90;

    // Create environmental configuration template
    const environmentalConfig = {
      temperature: {
        day: 78,
        night: 68,
        variance: 2
      },
      humidity: {
        veg: 65,
        flower: 45,
        variance: 5
      },
      co2: {
        target: 900,
        variance: 100
      }
    };

    const lightingConfig = {
      veg: {
        schedule: "18/6",
        ppfd: 400,
        dli: 30
      },
      flower: {
        schedule: "12/12", 
        ppfd: 600,
        dli: 40
      }
    };

    const nutritionConfig = {
      ec: {
        veg: 1.2,
        flower: 1.6,
        variance: 0.2
      },
      ph: {
        target: 6.0,
        variance: 0.3
      }
    };

    const [virtualTwin] = await db
      .insert(virtualTwins)
      .values({
        accountId,
        userId,
        sourceGrowId: data.sourceGrowId,
        sourceHarvestId: harvest?.id,
        name: data.name,
        description: data.description,
        strain: grow.strain,
        tags: data.tags || [],
        sourceYieldPerSqft: yieldPerSqft,
        sourceThcContent: harvest?.thcContent || 0,
        sourceCostPerGram: 3.50, // Placeholder - would calculate from cost data
        sourceCycleLength: cycleLength,
        environmentalConfig,
        lightingConfig,
        nutritionConfig,
        usageCount: 0,
        isActive: true,
      })
      .returning();

    return virtualTwin;
  }

  async runSimulation(accountId: number, userId: number, virtualTwinId: number, data: {
    simulationName: string;
    targetRoom?: string;
    modifications?: string;
  }) {
    // Get virtual twin
    const [virtualTwin] = await db
      .select()
      .from(virtualTwins)
      .where(and(eq(virtualTwins.id, virtualTwinId), eq(virtualTwins.accountId, accountId)))
      .limit(1);

    if (!virtualTwin) {
      throw new Error("Virtual twin not found");
    }

    // AI simulation logic (simplified)
    const baseYield = Number(virtualTwin.sourceYieldPerSqft) || 1.0;
    const baseQuality = 8; // 1-10 scale
    const baseCosts = 2500; // Base cost estimate

    // Apply modifications and room factors
    let yieldModifier = 1.0;
    let qualityModifier = 1.0;
    let costModifier = 1.0;
    let confidence = 0.85;

    // Room size factor
    if (data.targetRoom === "room-b") {
      yieldModifier *= 1.1; // Larger room, better conditions
      costModifier *= 1.15;
    } else if (data.targetRoom === "greenhouse") {
      yieldModifier *= 1.2;
      costModifier *= 0.9; // Natural light saves energy
      confidence *= 0.9; // More variables
    }

    // Modifications factor
    if (data.modifications) {
      if (data.modifications.toLowerCase().includes("co2")) {
        yieldModifier *= 1.05;
        qualityModifier *= 1.02;
        costModifier *= 1.1;
      }
      if (data.modifications.toLowerCase().includes("extend")) {
        yieldModifier *= 1.03;
        costModifier *= 1.08;
      }
    }

    // Calculate predictions
    const estimatedYield = baseYield * yieldModifier;
    const estimatedQuality = Math.min(10, baseQuality * qualityModifier);
    const estimatedCosts = baseCosts * costModifier;
    const estimatedProfit = (estimatedYield * 400 * 8) - estimatedCosts; // 400 sqft * $8/gram

    // Risk factors
    const riskFactors = [
      ...(confidence < 0.8 ? ["High environmental variability"] : []),
      ...(yieldModifier > 1.15 ? ["Aggressive yield targets"] : []),
      ...(data.targetRoom === "greenhouse" ? ["Weather dependency"] : []),
    ];

    const predictedOutcomes = {
      yield: {
        value: estimatedYield,
        confidence: confidence * 100,
        range: [estimatedYield * 0.9, estimatedYield * 1.1]
      },
      quality: {
        value: estimatedQuality,
        confidence: confidence * 100,
        range: [Math.max(1, estimatedQuality - 1), Math.min(10, estimatedQuality + 1)]
      },
      timeline: {
        estimated: Number(virtualTwin.sourceCycleLength) || 90,
        confidence: confidence * 100
      }
    };

    const [simulation] = await db
      .insert(replicationSimulations)
      .values({
        accountId,
        userId,
        virtualTwinId,
        simulationName: data.simulationName,
        targetRoomConfig: { room: data.targetRoom },
        proposedModifications: data.modifications ? { notes: data.modifications } : null,
        predictedOutcomes,
        riskFactors,
        confidenceScore: confidence,
        estimatedYield,
        estimatedQuality: Math.round(estimatedQuality),
        estimatedCosts,
        estimatedProfit,
      })
      .returning();

    return simulation;
  }

  async getSimulations(accountId: number, virtualTwinId: number) {
    return await db
      .select()
      .from(replicationSimulations)
      .where(
        and(
          eq(replicationSimulations.virtualTwinId, virtualTwinId),
          eq(replicationSimulations.accountId, accountId)
        )
      )
      .orderBy(desc(replicationSimulations.createdAt));
  }

  async createReplication(accountId: number, userId: number, data: {
    virtualTwinId: number;
    targetGrowId: number;
    name: string;
    modifiedConfig?: any;
    adjustmentNotes?: string;
  }) {
    const [replication] = await db
      .insert(virtualTwinReplications)
      .values({
        accountId,
        userId,
        virtualTwinId: data.virtualTwinId,
        targetGrowId: data.targetGrowId,
        name: data.name,
        status: "planned",
        modifiedConfig: data.modifiedConfig,
        adjustmentNotes: data.adjustmentNotes,
      })
      .returning();

    // Update usage count
    await db
      .update(virtualTwins)
      .set({
        usageCount: sql`${virtualTwins.usageCount} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(virtualTwins.id, data.virtualTwinId));

    return replication;
  }
}

export const virtualTwinService = new VirtualTwinService();