import { db } from "../server/db";
import { users, grows, environmentalReadings, harvests, lightingSchedules, plantObservations, systemAlerts } from "../shared/schema";

async function clearDatabase() {
  console.log("Clearing existing data...");
  await db.delete(systemAlerts);
  await db.delete(plantObservations);
  await db.delete(lightingSchedules);
  await db.delete(harvests);
  await db.delete(environmentalReadings);
  await db.delete(grows);
  await db.delete(users);
  console.log("Database cleared");
}

async function seedData() {
  console.log("Starting to seed database with comprehensive cultivation data...");

  try {
    // Clear existing data first
    await clearDatabase();

    // Create multiple users for different scenarios
    const [user] = await db.insert(users).values({
      username: "growmaster",
      password: "hashedpassword",
      email: "john@cultivationanalytics.com",
      role: "grower"
    }).returning();

    console.log("Created sample user:", user.username);

    // Create comprehensive grows across multiple rooms and stages
    const sampleGrows = [
      // Active Flowering Grows
      {
        userId: user.id,
        name: "Blue Dream Batch #47",
        strain: "Blue Dream",
        stage: "flowering",
        plantCount: 48,
        startDate: new Date("2024-10-15"),
        expectedHarvestDate: new Date("2025-01-15"),
        room: "Flower Room A",
        isActive: true
      },
      {
        userId: user.id,
        name: "Wedding Cake Batch #23",
        strain: "Wedding Cake",
        stage: "flowering",
        plantCount: 36,
        startDate: new Date("2024-10-22"),
        expectedHarvestDate: new Date("2025-01-22"),
        room: "Flower Room B",
        isActive: true
      },
      // Active Vegetative Grows
      {
        userId: user.id,
        name: "OG Kush Batch #89",
        strain: "OG Kush",
        stage: "vegetative",
        plantCount: 64,
        startDate: new Date("2024-11-20"),
        expectedHarvestDate: new Date("2025-02-28"),
        room: "Veg Room A",
        isActive: true
      },
      {
        userId: user.id,
        name: "Gelato Batch #12",
        strain: "Gelato",
        stage: "vegetative",
        plantCount: 32,
        startDate: new Date("2024-12-01"),
        expectedHarvestDate: new Date("2025-03-15"),
        room: "Veg Room B",
        isActive: true
      },
      // Seedling/Clone Stage
      {
        userId: user.id,
        name: "White Widow Clones #156",
        strain: "White Widow",
        stage: "seedling",
        plantCount: 120,
        startDate: new Date("2024-12-20"),
        expectedHarvestDate: new Date("2025-04-15"),
        room: "Clone Room",
        isActive: true
      },
      {
        userId: user.id,
        name: "Northern Lights Seeds #78",
        strain: "Northern Lights",
        stage: "seedling",
        plantCount: 24,
        startDate: new Date("2024-12-25"),
        expectedHarvestDate: new Date("2025-04-20"),
        room: "Seed Room",
        isActive: true
      },
      // Recently Harvested
      {
        userId: user.id,
        name: "Purple Haze Batch #34",
        strain: "Purple Haze",
        stage: "harvest",
        plantCount: 42,
        startDate: new Date("2024-07-01"),
        expectedHarvestDate: new Date("2024-12-01"),
        room: "Flower Room A",
        isActive: false
      },
      {
        userId: user.id,
        name: "Amnesia Haze Batch #67",
        strain: "Amnesia Haze",
        stage: "harvest",
        plantCount: 38,
        startDate: new Date("2024-06-15"),
        expectedHarvestDate: new Date("2024-11-15"),
        room: "Flower Room B",
        isActive: false
      },
      {
        userId: user.id,
        name: "Sour Diesel Batch #91",
        strain: "Sour Diesel",
        stage: "harvest",
        plantCount: 45,
        startDate: new Date("2024-05-20"),
        expectedHarvestDate: new Date("2024-10-20"),
        room: "Flower Room C",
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

    // Create comprehensive harvest records
    const sampleHarvests = [
      // Recent Harvests
      {
        growId: createdGrows[6].id, // Purple Haze Batch #34
        strain: "Purple Haze",
        harvestDate: new Date("2024-12-01"),
        wetWeight: "156.80",
        dryWeight: "34.20",
        quality: "Premium",
        thcContent: "24.5",
        cbdContent: "0.8",
        wastage: "8.20",
        notes: "Excellent trichome development, perfect harvest timing. Dense buds with strong terpene profile."
      },
      {
        growId: createdGrows[7].id, // Amnesia Haze Batch #67
        strain: "Amnesia Haze",
        harvestDate: new Date("2024-11-15"),
        wetWeight: "172.40",
        dryWeight: "38.90",
        quality: "Premium",
        thcContent: "26.8",
        cbdContent: "0.6",
        wastage: "4.50",
        notes: "Outstanding harvest, exceeded expectations. Excellent cure quality."
      },
      {
        growId: createdGrows[8].id, // Sour Diesel Batch #91
        strain: "Sour Diesel",
        harvestDate: new Date("2024-10-20"),
        wetWeight: "184.60",
        dryWeight: "42.15",
        quality: "Premium",
        thcContent: "22.3",
        cbdContent: "1.1",
        wastage: "6.80",
        notes: "Strong diesel aroma, excellent structure. Premium grade achieved."
      },
      // Historical Harvests for Reports
      {
        growId: createdGrows[6].id,
        strain: "Girl Scout Cookies",
        harvestDate: new Date("2024-09-15"),
        wetWeight: "142.30",
        dryWeight: "31.80",
        quality: "Good",
        thcContent: "23.1",
        cbdContent: "0.9",
        wastage: "7.20",
        notes: "Good yield, minor nutrient issues mid-flower. Quality acceptable."
      },
      {
        growId: createdGrows[7].id,
        strain: "Gorilla Glue #4",
        harvestDate: new Date("2024-08-28"),
        wetWeight: "168.90",
        dryWeight: "37.40",
        quality: "Premium",
        thcContent: "28.2",
        cbdContent: "0.4",
        wastage: "5.10",
        notes: "Exceptional resin production. One of our best batches this year."
      },
      {
        growId: createdGrows[8].id,
        strain: "Jack Herer",
        harvestDate: new Date("2024-07-30"),
        wetWeight: "155.70",
        dryWeight: "35.20",
        quality: "Good",
        thcContent: "21.8",
        cbdContent: "1.3",
        wastage: "8.90",
        notes: "Classic sativa effects, good structure. Some heat stress during late flower."
      },
      {
        growId: createdGrows[6].id,
        strain: "Zkittlez",
        harvestDate: new Date("2024-06-25"),
        wetWeight: "138.40",
        dryWeight: "29.60",
        quality: "Fair",
        thcContent: "19.7",
        cbdContent: "1.0",
        wastage: "12.30",
        notes: "Lower yield due to pest issues early in flower. Quality affected."
      },
      {
        growId: createdGrows[7].id,
        strain: "Bubble Kush",
        harvestDate: new Date("2024-05-18"),
        wetWeight: "149.20",
        dryWeight: "33.10",
        quality: "Good",
        thcContent: "22.9",
        cbdContent: "0.7",
        wastage: "6.40",
        notes: "Solid indica characteristics. Good bag appeal and structure."
      }
    ];

    await db.insert(harvests).values(sampleHarvests);
    console.log(`Created ${sampleHarvests.length} harvest records`);

    // Create comprehensive lighting schedules for all rooms
    const lightingScheduleData = [
      // Flowering Room Schedules (12/12)
      {
        growId: createdGrows[0].id, // Blue Dream Batch #47
        name: "Flower Room A - 12/12 High Intensity",
        schedule: [
          { time: "12AM", intensity: 0 },
          { time: "2AM", intensity: 0 },
          { time: "4AM", intensity: 0 },
          { time: "6AM", intensity: 0 },
          { time: "8AM", intensity: 850 },
          { time: "10AM", intensity: 900 },
          { time: "12PM", intensity: 900 },
          { time: "2PM", intensity: 900 },
          { time: "4PM", intensity: 850 },
          { time: "6PM", intensity: 750 },
          { time: "8PM", intensity: 0 },
          { time: "10PM", intensity: 0 }
        ],
        isActive: true
      },
      {
        growId: createdGrows[1].id, // Wedding Cake Batch #23
        name: "Flower Room B - 12/12 Standard",
        schedule: [
          { time: "12AM", intensity: 0 },
          { time: "6AM", intensity: 0 },
          { time: "8AM", intensity: 800 },
          { time: "12PM", intensity: 850 },
          { time: "4PM", intensity: 800 },
          { time: "8PM", intensity: 0 },
          { time: "10PM", intensity: 0 }
        ],
        isActive: true
      },
      // Vegetative Room Schedules (18/6)
      {
        growId: createdGrows[2].id, // OG Kush Batch #89
        name: "Veg Room A - 18/6 Standard",
        schedule: [
          { time: "12AM", intensity: 0 },
          { time: "4AM", intensity: 0 },
          { time: "6AM", intensity: 650 },
          { time: "8AM", intensity: 700 },
          { time: "12PM", intensity: 750 },
          { time: "4PM", intensity: 700 },
          { time: "8PM", intensity: 650 },
          { time: "10PM", intensity: 550 },
          { time: "12AM", intensity: 0 }
        ],
        isActive: true
      },
      {
        growId: createdGrows[3].id, // Gelato Batch #12
        name: "Veg Room B - 18/6 Optimized",
        schedule: [
          { time: "12AM", intensity: 0 },
          { time: "6AM", intensity: 600 },
          { time: "9AM", intensity: 700 },
          { time: "12PM", intensity: 750 },
          { time: "3PM", intensity: 700 },
          { time: "6PM", intensity: 650 },
          { time: "9PM", intensity: 600 },
          { time: "12AM", intensity: 0 }
        ],
        isActive: true
      },
      // Clone/Seedling Schedules (24/0 or 20/4)
      {
        growId: createdGrows[4].id, // White Widow Clones
        name: "Clone Room - 20/4 Gentle",
        schedule: [
          { time: "12AM", intensity: 0 },
          { time: "4AM", intensity: 0 },
          { time: "6AM", intensity: 400 },
          { time: "12PM", intensity: 500 },
          { time: "6PM", intensity: 450 },
          { time: "10PM", intensity: 400 },
          { time: "2AM", intensity: 0 }
        ],
        isActive: true
      },
      {
        growId: createdGrows[5].id, // Northern Lights Seeds
        name: "Seed Room - 24/0 Continuous",
        schedule: [
          { time: "12AM", intensity: 300 },
          { time: "6AM", intensity: 350 },
          { time: "12PM", intensity: 400 },
          { time: "6PM", intensity: 350 },
          { time: "12AM", intensity: 300 }
        ],
        isActive: true
      }
    ];

    await db.insert(lightingSchedules).values(lightingScheduleData);
    console.log(`Created ${lightingScheduleData.length} lighting schedules`);

    // Create comprehensive plant observations for all active grows
    const observationData = [];
    const healthStatuses = ["Excellent", "Good", "Fair", "Poor"];
    const observationNotes = [
      "Vigorous growth with strong branching structure",
      "Leaves showing excellent green color, no deficiencies",
      "Minor yellowing on lower fan leaves - normal senescence",
      "Slight nutrient burn on leaf tips - adjusted feeding",
      "Excellent trichome development starting",
      "Strong stem structure, good light penetration",
      "Some minor pest pressure - applied IPM protocol",
      "Flowering sites developing rapidly",
      "pH fluctuation detected - corrected nutrient solution",
      "Root development looking healthy in inspection",
      "Canopy management performed - lollipopping completed",
      "Environmental stress from heat spike yesterday",
      "Recovery excellent after training session",
      "Pistil production increasing daily",
      "Trichome production accelerating",
      "Pre-harvest inspection - 2 weeks to go",
      "Fade beginning as expected in final weeks",
      "Harvest window opening soon",
      "Clone mother showing strong growth",
      "Seedlings establishing root systems well"
    ];

    // Add observations for all active grows
    for (const grow of createdGrows.slice(0, 6)) { // All active grows
      const numObservations = grow.stage === "flowering" ? 12 : grow.stage === "vegetative" ? 8 : 5;
      
      for (let i = 0; i < numObservations; i++) {
        const observationDate = new Date(now.getTime() - (i * 3 * 24 * 60 * 60 * 1000)); // Every 3 days
        const baseHeight = grow.stage === "flowering" ? 36 : grow.stage === "vegetative" ? 24 : 8;
        const growthRate = grow.stage === "flowering" ? 2 : grow.stage === "vegetative" ? 4 : 1;
        
        observationData.push({
          growId: grow.id,
          observationDate: observationDate,
          healthStatus: healthStatuses[Math.floor(Math.random() * (grow.stage === "seedling" ? 2 : 3))], // Seedlings less likely to be poor
          height: (baseHeight + (numObservations - i) * growthRate + Math.random() * 3).toFixed(2),
          notes: observationNotes[Math.floor(Math.random() * observationNotes.length)],
          photoUrl: null
        });
      }
    }

    await db.insert(plantObservations).values(observationData);
    console.log(`Created ${observationData.length} plant observations`);

    // Create comprehensive system alerts for all modules
    const alertData = [
      // Critical Environmental Alerts
      {
        userId: user.id,
        type: "error",
        message: "Flower Room B CO2 sensor offline - check connection immediately",
        isRead: false
      },
      {
        userId: user.id,
        type: "warning",
        message: "Veg Room A humidity levels above optimal range (72%) - adjust ventilation",
        isRead: false
      },
      {
        userId: user.id,
        type: "error",
        message: "Clone Room temperature spike detected (89°F) - cooling system malfunction",
        isRead: false
      },
      
      // Harvest and Growth Alerts
      {
        userId: user.id,
        type: "info",
        message: "Blue Dream Batch #47 harvest window opening in 12 days - prepare drying room",
        isRead: false
      },
      {
        userId: user.id,
        type: "info",
        message: "Wedding Cake Batch #23 entering final flush period - switch to water only",
        isRead: false
      },
      {
        userId: user.id,
        type: "success",
        message: "Purple Haze Batch #34 harvest completed - 34.2 lbs dry weight achieved",
        isRead: true
      },
      
      // Plant Health Alerts
      {
        userId: user.id,
        type: "warning",
        message: "Pest pressure detected in Veg Room B - implement IPM protocol",
        isRead: false
      },
      {
        userId: user.id,
        type: "warning",
        message: "Nutrient burn observed on OG Kush Batch #89 - reduce feeding concentration",
        isRead: false
      },
      {
        userId: user.id,
        type: "info",
        message: "White Widow clones showing 95% survival rate - excellent propagation success",
        isRead: true
      },
      
      // Lighting System Alerts
      {
        userId: user.id,
        type: "error",
        message: "Flower Room A light #3 ballast failure - replace immediately",
        isRead: false
      },
      {
        userId: user.id,
        type: "warning",
        message: "Veg Room B light intensity 15% below target - check bulb degradation",
        isRead: false
      },
      {
        userId: user.id,
        type: "success",
        message: "All lighting schedules running optimally across 6 grow rooms",
        isRead: true
      },
      
      // System and Equipment Alerts
      {
        userId: user.id,
        type: "warning",
        message: "Irrigation system pressure drop in Flower Room A - check for leaks",
        isRead: false
      },
      {
        userId: user.id,
        type: "error",
        message: "Backup generator failed weekly test - schedule maintenance",
        isRead: false
      },
      {
        userId: user.id,
        type: "info",
        message: "Monthly calibration due for pH meters in all rooms",
        isRead: false
      },
      {
        userId: user.id,
        type: "success",
        message: "Security system armed - all entry points secured",
        isRead: true
      },
      
      // Compliance and Regulatory
      {
        userId: user.id,
        type: "warning",
        message: "State inspection scheduled for next week - prepare documentation",
        isRead: false
      },
      {
        userId: user.id,
        type: "info",
        message: "Seed-to-sale tracking updated - all plants accounted for",
        isRead: true
      },
      
      // Historical Alerts (older)
      {
        userId: user.id,
        type: "success",
        message: "Amnesia Haze Batch #67 exceeded yield projections by 18%",
        isRead: true
      },
      {
        userId: user.id,
        type: "info",
        message: "New LED fixtures installed in Veg Room A - 20% efficiency improvement",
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