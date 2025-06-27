import { db } from "../server/db";
import { users, grows, environmentalReadings, harvests, lightingSchedules, plantObservations, systemAlerts } from "../shared/schema";

async function seedData() {
  console.log("Starting to seed database with sample cultivation data...");

  try {
    // Create a sample user
    const [user] = await db.insert(users).values({
      username: "growmaster",
      password: "hashedpassword",
      email: "john@cultivationanalytics.com",
      role: "grower"
    }).returning();

    console.log("Created sample user:", user.username);

    // Create sample grows
    const sampleGrows = [
      {
        userId: user.id,
        name: "Blue Dream - Room A",
        strain: "Blue Dream",
        stage: "flowering",
        plantCount: 48,
        startDate: new Date("2024-10-15"),
        expectedHarvestDate: new Date("2025-01-15"),
        room: "Room A",
        isActive: true
      },
      {
        userId: user.id,
        name: "OG Kush - Room B",
        strain: "OG Kush",
        stage: "vegetative",
        plantCount: 32,
        startDate: new Date("2024-11-20"),
        expectedHarvestDate: new Date("2025-02-20"),
        room: "Room B",
        isActive: true
      },
      {
        userId: user.id,
        name: "White Widow - Room C",
        strain: "White Widow",
        stage: "seedling",
        plantCount: 24,
        startDate: new Date("2024-12-10"),
        expectedHarvestDate: new Date("2025-03-10"),
        room: "Room C",
        isActive: true
      },
      {
        userId: user.id,
        name: "Purple Haze - Room A",
        strain: "Purple Haze",
        stage: "harvest",
        plantCount: 36,
        startDate: new Date("2024-07-01"),
        expectedHarvestDate: new Date("2024-12-01"),
        room: "Room A",
        isActive: false
      }
    ];

    const createdGrows = await db.insert(grows).values(sampleGrows).returning();
    console.log(`Created ${createdGrows.length} sample grows`);

    // Create environmental readings for the last 30 days
    const environmentalData = [];
    const now = new Date();
    
    for (const grow of createdGrows.slice(0, 3)) { // Only active grows
      for (let i = 30; i >= 0; i--) {
        const timestamp = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
        
        // Generate realistic environmental data with some variation
        const baseTemp = 75 + Math.sin(i * 0.1) * 3 + (Math.random() - 0.5) * 2;
        const baseHumidity = 60 + Math.sin(i * 0.15) * 8 + (Math.random() - 0.5) * 5;
        const baseCO2 = 1200 + Math.sin(i * 0.2) * 200 + (Math.random() - 0.5) * 100;
        const baseLightIntensity = grow.stage === "flowering" ? 850 : 650;
        
        environmentalData.push({
          growId: grow.id,
          temperature: baseTemp.toFixed(1),
          humidity: baseHumidity.toFixed(1),
          co2Level: Math.round(baseCO2),
          lightIntensity: baseLightIntensity + Math.round((Math.random() - 0.5) * 100),
          ph: (6.0 + (Math.random() - 0.5) * 0.8).toFixed(1),
          airflow: (450 + (Math.random() - 0.5) * 100).toFixed(2),
          timestamp: timestamp
        });
      }
    }

    await db.insert(environmentalReadings).values(environmentalData);
    console.log(`Created ${environmentalData.length} environmental readings`);

    // Create sample harvests
    const sampleHarvests = [
      {
        growId: createdGrows[3].id, // Purple Haze (completed)
        strain: "Purple Haze",
        harvestDate: new Date("2024-12-01"),
        wetWeight: "145.50",
        dryWeight: "32.75",
        quality: "Premium",
        thcContent: "24.5",
        cbdContent: "0.8",
        wastage: "8.20",
        notes: "Excellent trichome development, perfect harvest timing"
      },
      {
        growId: createdGrows[3].id,
        strain: "Gelato",
        harvestDate: new Date("2024-11-15"),
        wetWeight: "128.30",
        dryWeight: "28.90",
        quality: "Good",
        thcContent: "22.1",
        cbdContent: "1.2",
        wastage: "5.80",
        notes: "Good yield, some minor nutrient burn on lower leaves"
      },
      {
        growId: createdGrows[3].id,
        strain: "Amnesia Haze",
        harvestDate: new Date("2024-10-20"),
        wetWeight: "162.80",
        dryWeight: "38.40",
        quality: "Premium",
        thcContent: "26.8",
        cbdContent: "0.6",
        wastage: "4.50",
        notes: "Outstanding harvest, exceeded expectations"
      }
    ];

    await db.insert(harvests).values(sampleHarvests);
    console.log(`Created ${sampleHarvests.length} harvest records`);

    // Create lighting schedules
    const lightingScheduleData = [
      {
        growId: createdGrows[0].id, // Blue Dream - flowering
        name: "Flowering 12/12",
        schedule: [
          { time: "12AM", intensity: 0 },
          { time: "4AM", intensity: 0 },
          { time: "8AM", intensity: 850 },
          { time: "12PM", intensity: 850 },
          { time: "4PM", intensity: 850 },
          { time: "8PM", intensity: 0 }
        ],
        isActive: true
      },
      {
        growId: createdGrows[1].id, // OG Kush - vegetative
        name: "Vegetative 18/6",
        schedule: [
          { time: "12AM", intensity: 0 },
          { time: "6AM", intensity: 650 },
          { time: "12PM", intensity: 650 },
          { time: "6PM", intensity: 650 },
          { time: "12AM", intensity: 0 }
        ],
        isActive: true
      }
    ];

    await db.insert(lightingSchedules).values(lightingScheduleData);
    console.log(`Created ${lightingScheduleData.length} lighting schedules`);

    // Create plant observations
    const observationData = [];
    for (const grow of createdGrows.slice(0, 3)) {
      for (let i = 0; i < 5; i++) {
        const observationDate = new Date(now.getTime() - (i * 7 * 24 * 60 * 60 * 1000));
        observationData.push({
          growId: grow.id,
          observationDate: observationDate,
          healthStatus: ["Excellent", "Good", "Fair"][Math.floor(Math.random() * 3)],
          height: (15 + i * 3 + Math.random() * 5).toFixed(2),
          notes: [
            "Healthy growth, no signs of stress",
            "Minor nutrient deficiency spotted on lower leaves",
            "Excellent branching development",
            "Some aphids spotted, applied organic treatment",
            "Pre-flowering pistils beginning to show"
          ][i],
          photoUrl: null
        });
      }
    }

    await db.insert(plantObservations).values(observationData);
    console.log(`Created ${observationData.length} plant observations`);

    // Create system alerts
    const alertData = [
      {
        userId: user.id,
        type: "warning",
        message: "Room B humidity levels above optimal range (68%)",
        isRead: false
      },
      {
        userId: user.id,
        type: "info",
        message: "Blue Dream harvest window opening in 14 days",
        isRead: false
      },
      {
        userId: user.id,
        type: "error",
        message: "Room C CO2 sensor offline - check connection",
        isRead: false
      },
      {
        userId: user.id,
        type: "success",
        message: "Room A environmental conditions optimal",
        isRead: true
      }
    ];

    await db.insert(systemAlerts).values(alertData);
    console.log(`Created ${alertData.length} system alerts`);

    console.log("✅ Database seeded successfully with cultivation data!");
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run the seed function
seedData().catch(console.error);