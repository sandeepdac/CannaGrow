import { db } from "../server/db";
import { virtualTwins, grows, harvests } from "../shared/schema";
import { eq } from "drizzle-orm";

async function seedVirtualTwinData() {
  console.log("Starting virtual twin data seeding...");

  try {
    // First, get some existing grows and harvests to create virtual twins from
    const existingGrows = await db
      .select()
      .from(grows)
      .where(eq(grows.accountId, 1))
      .limit(3);

    if (existingGrows.length === 0) {
      console.log("No grows found, creating sample grows first...");
      
      // Create sample grows
      const sampleGrows = await db
        .insert(grows)
        .values([
          {
            accountId: 1,
            userId: 4,
            name: "OG Kush Elite Batch",
            strain: "OG Kush",
            stage: "harvest",
            plantCount: 48,
            startDate: new Date("2024-09-01"),
            expectedHarvestDate: new Date("2024-11-30"),
            room: "Room A",
            isActive: false,
          },
          {
            accountId: 1,
            userId: 4,
            name: "Blue Dream Premium",
            strain: "Blue Dream",
            stage: "harvest",
            plantCount: 36,
            startDate: new Date("2024-10-01"),
            expectedHarvestDate: new Date("2024-12-30"),
            room: "Room B",
            isActive: false,
          },
          {
            accountId: 1,
            userId: 4,
            name: "Gorilla Glue #4",
            strain: "Gorilla Glue #4",
            stage: "harvest",
            plantCount: 40,
            startDate: new Date("2024-08-15"),
            expectedHarvestDate: new Date("2024-11-15"),
            room: "Room C",
            isActive: false,
          },
        ])
        .returning();

      // Create sample harvests for these grows
      await db
        .insert(harvests)
        .values([
          {
            growId: sampleGrows[0].id,
            strain: "OG Kush",
            wetWeight: 720, // 1.8g per sqft for 400 sqft
            dryWeight: 600,
            trimWeight: 580,
            qualityRating: 9,
            thcContent: 22.5,
            cbdContent: 0.8,
            terpeneProfile: "Myrcene, Limonene, Caryophyllene",
            notes: "Exceptional quality with dense, resinous buds",
          },
          {
            growId: sampleGrows[1].id,
            strain: "Blue Dream",
            wetWeight: 640, // 1.6g per sqft
            dryWeight: 520,
            trimWeight: 500,
            qualityRating: 8,
            thcContent: 18.2,
            cbdContent: 1.2,
            terpeneProfile: "Myrcene, Pinene, Linalool",
            notes: "Great yield with excellent bag appeal",
          },
          {
            growId: sampleGrows[2].id,
            strain: "Gorilla Glue #4",
            wetWeight: 800, // 2.0g per sqft
            dryWeight: 680,
            trimWeight: 650,
            qualityRating: 10,
            thcContent: 25.1,
            cbdContent: 0.5,
            terpeneProfile: "Caryophyllene, Limonene, Myrcene",
            notes: "Outstanding performance, perfect environmental control",
          },
        ]);

      console.log("Created sample grows and harvests");
    }

    // Get the grows (either existing or newly created)
    const growsForTwins = await db
      .select()
      .from(grows)
      .where(eq(grows.accountId, 1))
      .limit(3);

    // Create virtual twins from these grows
    const virtualTwinData = [
      {
        accountId: 1,
        userId: 4,
        sourceGrowId: growsForTwins[0].id,
        sourceHarvestId: null,
        name: "OG Kush High-Yield Template",
        description: "Proven template for maximizing OG Kush yields in indoor hydroponic systems. Optimized for 400 sqft rooms with excellent environmental control.",
        strain: "OG Kush",
        tags: ["high-yield", "hydroponic", "indoor", "proven"],
        sourceYieldPerSqft: 1.8,
        sourceThcContent: 22.5,
        sourceCbdContent: 0.8,
        sourceEnergyEfficiency: 1.2,
        sourceCostPerGram: 2.85,
        sourceCycleLength: 90,
        environmentalConfig: {
          temperature: { day: 78, night: 68, variance: 2 },
          humidity: { veg: 65, flower: 45, variance: 5 },
          co2: { target: 900, variance: 100 }
        },
        lightingConfig: {
          veg: { schedule: "18/6", ppfd: 400, dli: 30 },
          flower: { schedule: "12/12", ppfd: 600, dli: 40 }
        },
        nutritionConfig: {
          ec: { veg: 1.2, flower: 1.6, variance: 0.2 },
          ph: { target: 6.0, variance: 0.3 }
        },
        usageCount: 3,
        avgReplicationYield: 1.75,
        isActive: true,
      },
      {
        accountId: 1,
        userId: 4,
        sourceGrowId: growsForTwins[1].id,
        sourceHarvestId: null,
        name: "Blue Dream Balanced Template",
        description: "Reliable Blue Dream configuration balancing yield and quality. Perfect for growers seeking consistent, high-quality results.",
        strain: "Blue Dream",
        tags: ["balanced", "quality", "consistent", "sativa-hybrid"],
        sourceYieldPerSqft: 1.6,
        sourceThcContent: 18.2,
        sourceCbdContent: 1.2,
        sourceEnergyEfficiency: 1.0,
        sourceCostPerGram: 3.20,
        sourceCycleLength: 95,
        environmentalConfig: {
          temperature: { day: 76, night: 66, variance: 3 },
          humidity: { veg: 70, flower: 50, variance: 5 },
          co2: { target: 800, variance: 150 }
        },
        lightingConfig: {
          veg: { schedule: "18/6", ppfd: 350, dli: 28 },
          flower: { schedule: "12/12", ppfd: 550, dli: 38 }
        },
        nutritionConfig: {
          ec: { veg: 1.0, flower: 1.4, variance: 0.2 },
          ph: { target: 6.1, variance: 0.3 }
        },
        usageCount: 1,
        avgReplicationYield: 1.55,
        isActive: true,
      },
      {
        accountId: 1,
        userId: 4,
        sourceGrowId: growsForTwins[2].id,
        sourceHarvestId: null,
        name: "Gorilla Glue Elite Potency",
        description: "Elite-level Gorilla Glue #4 template optimized for maximum potency and resin production. Requires precise environmental control.",
        strain: "Gorilla Glue #4",
        tags: ["elite", "potency", "resin", "advanced"],
        sourceYieldPerSqft: 2.0,
        sourceThcContent: 25.1,
        sourceCbdContent: 0.5,
        sourceEnergyEfficiency: 1.4,
        sourceCostPerGram: 2.60,
        sourceCycleLength: 88,
        environmentalConfig: {
          temperature: { day: 80, night: 70, variance: 1 },
          humidity: { veg: 60, flower: 40, variance: 3 },
          co2: { target: 1000, variance: 50 }
        },
        lightingConfig: {
          veg: { schedule: "18/6", ppfd: 450, dli: 32 },
          flower: { schedule: "12/12", ppfd: 650, dli: 42 }
        },
        nutritionConfig: {
          ec: { veg: 1.4, flower: 1.8, variance: 0.1 },
          ph: { target: 5.9, variance: 0.2 }
        },
        usageCount: 5,
        avgReplicationYield: 1.95,
        isActive: true,
      },
    ];

    // Insert virtual twins
    const createdTwins = await db
      .insert(virtualTwins)
      .values(virtualTwinData)
      .returning();

    console.log(`Created ${createdTwins.length} virtual twins:`, createdTwins.map(t => t.name));

    console.log("Virtual twin data seeding completed successfully!");

  } catch (error) {
    console.error("Error seeding virtual twin data:", error);
    throw error;
  }
}

// Run seeding immediately
seedVirtualTwinData()
  .then(() => {
    console.log("Virtual twin seeding completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Virtual twin seeding failed:", error);
    process.exit(1);
  });

export { seedVirtualTwinData };