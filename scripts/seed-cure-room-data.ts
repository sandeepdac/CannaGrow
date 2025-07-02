import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import * as schema from "../shared/schema";

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });

async function seedCureRoomData() {
  console.log("Seeding cure room data...");
  
  try {
    // Get existing users and accounts from the database
    const [existingUser] = await db.select().from(schema.users).limit(1);
    const [existingAccount] = await db.select().from(schema.accounts).limit(1);
    
    if (!existingUser || !existingAccount) {
      throw new Error("No users or accounts found. Please run the main seed script first.");
    }
    
    const mockAccountId = existingAccount.id;
    const mockUserId = existingUser.id;

    // Create cure rooms
    const cureRooms = [
      {
        userId: mockUserId,
        accountId: mockAccountId,
        name: "Cure Room A",
        location: "Building 1, Floor 2",
        capacity: 100,
        isActive: true,
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        name: "Cure Room B",
        location: "Building 1, Floor 2",
        capacity: 75,
        isActive: true,
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        name: "Cure Room C",
        location: "Building 2, Floor 1",
        capacity: 150,
        isActive: true,
      },
    ];

    const insertedRooms = await db.insert(schema.cureRooms).values(cureRooms).returning();
    console.log(`✓ Created ${insertedRooms.length} cure rooms`);

    // Create environment profiles
    const environmentProfiles = [
      {
        userId: mockUserId,
        accountId: mockAccountId,
        name: "Standard Drying",
        strain: null,
        cureStage: "drying" as const,
        targetTemperature: "20.0",
        targetHumidity: "55.0",
        airExchangeRate: "2.5",
        duration: 7,
        description: "Standard drying profile for most strains",
        isDefault: true,
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        name: "High Terpene Preservation",
        strain: "OG Kush",
        cureStage: "drying" as const,
        targetTemperature: "18.0",
        targetHumidity: "60.0",
        airExchangeRate: "1.5",
        duration: 10,
        description: "Low-temperature cure for maximum terpene preservation",
        isDefault: false,
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        name: "Sweating Phase",
        strain: null,
        cureStage: "sweating" as const,
        targetTemperature: "22.0",
        targetHumidity: "50.0",
        airExchangeRate: "3.0",
        duration: 3,
        description: "Sweating phase to even out moisture content",
        isDefault: true,
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        name: "Final Cure",
        strain: null,
        cureStage: "sealed_cure" as const,
        targetTemperature: "19.0",
        targetHumidity: "58.0",
        airExchangeRate: "1.0",
        duration: 14,
        description: "Final sealed cure for smoothness and flavor development",
        isDefault: true,
      },
    ];

    const insertedProfiles = await db.insert(schema.cureEnvironmentProfiles).values(environmentProfiles).returning();
    console.log(`✓ Created ${insertedProfiles.length} environment profiles`);

    // Create cure batches
    const cureBatches = [
      {
        userId: mockUserId,
        accountId: mockAccountId,
        cureRoomId: insertedRooms[0].id,
        harvestId: null,
        strain: "OG Kush",
        batchName: "OGK-2024-001",
        initialWeight: "25.5",
        currentWeight: "22.3",
        targetMoisture: "12.0",
        cureStage: "drying" as const,
        startDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
        expectedEndDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        actualEndDate: null,
        qualityScore: null,
        notes: "Premium indoor harvest, targeting high terpene retention",
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        cureRoomId: insertedRooms[1].id,
        harvestId: null,
        strain: "Blue Dream",
        batchName: "BD-2024-002",
        initialWeight: "18.2",
        currentWeight: "16.8",
        targetMoisture: "11.5",
        cureStage: "sweating" as const,
        startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        expectedEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        actualEndDate: null,
        qualityScore: null,
        notes: "Fast drying due to low humidity in facility",
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        cureRoomId: insertedRooms[2].id,
        harvestId: null,
        strain: "Girl Scout Cookies",
        batchName: "GSC-2024-003",
        initialWeight: "32.1",
        currentWeight: "28.7",
        targetMoisture: "12.5",
        cureStage: "sealed_cure" as const,
        startDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 21 days ago
        expectedEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        actualEndDate: null,
        qualityScore: null,
        notes: "Excellent initial quality, expecting premium grade",
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        cureRoomId: insertedRooms[0].id,
        harvestId: null,
        strain: "White Widow",
        batchName: "WW-2024-004",
        initialWeight: "28.9",
        currentWeight: "28.9",
        targetMoisture: "12.0",
        cureStage: "complete" as const,
        startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000), // 45 days ago
        expectedEndDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        actualEndDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
        qualityScore: "92.5",
        notes: "Completed cure with excellent results. Great bag appeal and aroma.",
      },
      {
        userId: mockUserId,
        accountId: mockAccountId,
        cureRoomId: insertedRooms[1].id,
        harvestId: null,
        strain: "Gorilla Glue #4",
        batchName: "GG4-2024-005",
        initialWeight: "41.7",
        currentWeight: "41.7",
        targetMoisture: "11.8",
        cureStage: "complete" as const,
        startDate: new Date(Date.now() - 52 * 24 * 60 * 60 * 1000), // 52 days ago
        expectedEndDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
        actualEndDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), // 12 days ago
        qualityScore: "88.0",
        notes: "Good cure, minor terpene loss due to temperature spike on day 3",
      },
    ];

    const insertedBatches = await db.insert(schema.cureBatches).values(cureBatches).returning();
    console.log(`✓ Created ${insertedBatches.length} cure batches`);

    // Create environment readings for active batches
    const activeBatches = insertedBatches.filter(batch => batch.cureStage !== 'complete');
    
    for (const batch of activeBatches) {
      const readings = [];
      const daysBack = 7; // Generate readings for last 7 days
      
      for (let i = daysBack; i >= 0; i--) {
        const timestamp = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        
        // Generate realistic readings based on cure stage
        let baseTemp = 20;
        let baseHumidity = 55;
        let baseAirExchange = 2.0;
        
        if (batch.cureStage === "sweating") {
          baseTemp = 22;
          baseHumidity = 50;
          baseAirExchange = 3.0;
        } else if (batch.cureStage === "sealed_cure") {
          baseTemp = 19;
          baseHumidity = 58;
          baseAirExchange = 1.0;
        }
        
        // Add some realistic variation
        const tempVariation = (Math.random() - 0.5) * 2; // ±1°C
        const humidityVariation = (Math.random() - 0.5) * 6; // ±3%
        const airExchangeVariation = (Math.random() - 0.5) * 0.4; // ±0.2
        
        const targetMoistureNum = parseFloat(batch.targetMoisture || "12.0");
        const initialWeightNum = parseFloat(batch.initialWeight);
        const estimatedMoisture = Math.max(8, targetMoistureNum + (Math.random() - 0.5) * 4);
        const weightLoss = (daysBack - i) * 0.1; // Gradual weight loss
        
        readings.push({
          userId: mockUserId,
          accountId: mockAccountId,
          cureBatchId: batch.id,
          cureRoomId: batch.cureRoomId,
          timestamp,
          temperature: (baseTemp + tempVariation).toFixed(1),
          humidity: (baseHumidity + humidityVariation).toFixed(1),
          airExchange: (baseAirExchange + airExchangeVariation).toFixed(1),
          lightLevel: "0.0", // Should be dark
          estimatedMoisture: estimatedMoisture.toFixed(1),
          weightReading: (initialWeightNum - weightLoss).toFixed(1),
        });
      }
      
      await db.insert(schema.cureEnvironmentReadings).values(readings);
    }
    
    console.log(`✓ Created environment readings for ${activeBatches.length} active batches`);

    // Create quality tests for completed batches
    const completedBatches = insertedBatches.filter(batch => batch.cureStage === 'complete');
    
    for (const batch of completedBatches) {
      const targetMoistureNum = parseFloat(batch.targetMoisture || "12.0");
      const qualityTest = {
        userId: mockUserId,
        accountId: mockAccountId,
        cureBatchId: batch.id,
        testDate: batch.actualEndDate || new Date(),
        moistureContent: (targetMoistureNum + (Math.random() - 0.5) * 1).toFixed(1),
        thcContent: (18 + Math.random() * 7).toFixed(2), // 18-25% THC
        cbdContent: (0.5 + Math.random() * 2).toFixed(2), // 0.5-2.5% CBD
        terpeneProfile: {
          myrcene: parseFloat((Math.random() * 2).toFixed(2)),
          limonene: parseFloat((Math.random() * 1.5).toFixed(2)),
          pinene: parseFloat((Math.random() * 1).toFixed(2)),
          linalool: parseFloat((Math.random() * 0.5).toFixed(2)),
          caryophyllene: parseFloat((Math.random() * 1.2).toFixed(2)),
        },
        terpeneRetention: (85 + Math.random() * 10).toFixed(1), // 85-95% retention
        aromaScore: Math.floor(7 + Math.random() * 3), // 7-10
        smoothnessScore: Math.floor(7 + Math.random() * 3), // 7-10
        overallQuality: Math.floor(parseFloat(batch.qualityScore || "85.0")),
        notes: batch.strain === "White Widow" 
          ? "Excellent cure with strong citrus notes and smooth smoke"
          : "Good overall quality with minor room for improvement in humidity control",
      };
      
      await db.insert(schema.cureQualityTests).values([qualityTest]);
    }
    
    console.log(`✓ Created quality tests for ${completedBatches.length} completed batches`);

    console.log("\n🌿 Cure room data seeding completed successfully!");
    console.log(`   • ${insertedRooms.length} cure rooms`);
    console.log(`   • ${insertedProfiles.length} environment profiles`);
    console.log(`   • ${insertedBatches.length} cure batches`);
    console.log(`   • Environment readings for ${activeBatches.length} active batches`);
    console.log(`   • Quality tests for ${completedBatches.length} completed batches`);
    
  } catch (error) {
    console.error("Error seeding cure room data:", error);
    throw error;
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedCureRoomData()
    .then(() => {
      console.log("Seeding completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Seeding failed:", error);
      process.exit(1);
    });
}

export { seedCureRoomData };