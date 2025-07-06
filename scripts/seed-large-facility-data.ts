import { db } from "../server/db";
import { 
  grows, 
  environmentalReadings, 
  plantObservations, 
  harvests,
  lightingSchedules,
  systemAlerts,
  photosynthesisMetrics,
  virtualTwins,
  replicationSimulations
} from "../shared/schema";
import { addDays, subDays } from "date-fns";

// Cannabis strain database for realistic data
const cannabisStrains = [
  { name: "Blue Dream", type: "Hybrid", flowering: 63, yield: "450-500g/m²", thc: "17-24%" },
  { name: "Girl Scout Cookies", type: "Hybrid", flowering: 63, yield: "400-450g/m²", thc: "18-28%" },
  { name: "OG Kush", type: "Hybrid", flowering: 56, yield: "400-500g/m²", thc: "19-26%" },
  { name: "White Widow", type: "Hybrid", flowering: 60, yield: "450-500g/m²", thc: "18-25%" },
  { name: "Northern Lights", type: "Indica", flowering: 50, yield: "400-500g/m²", thc: "16-21%" },
  { name: "Sour Diesel", type: "Sativa", flowering: 77, yield: "450-550g/m²", thc: "19-25%" },
  { name: "Jack Herer", type: "Sativa", flowering: 63, yield: "350-450g/m²", thc: "18-24%" },
  { name: "Purple Haze", type: "Sativa", flowering: 65, yield: "400-500g/m²", thc: "16-20%" },
  { name: "Granddaddy Purple", type: "Indica", flowering: 60, yield: "350-450g/m²", thc: "17-27%" },
  { name: "AK-47", type: "Hybrid", flowering: 56, yield: "350-500g/m²", thc: "13-20%" }
];

// Room configurations for 5 rooms
const roomConfigs = [
  { name: "Flower Room A", type: "flowering", capacity: 200, environment: "controlled" },
  { name: "Flower Room B", type: "flowering", capacity: 200, environment: "controlled" },
  { name: "Veg Room A", type: "vegetative", capacity: 300, environment: "controlled" },
  { name: "Veg Room B", type: "vegetative", capacity: 200, environment: "controlled" },
  { name: "Mother Room", type: "mother", capacity: 100, environment: "stable" }
];

function getRandomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function getRandomStrain() {
  return cannabisStrains[Math.floor(Math.random() * cannabisStrains.length)];
}

function generateEnvironmentalReading(roomName: string, roomType: string, date: Date, growId?: number) {
  let baseTemp, baseHumidity, baseCO2, baseLightIntensity;
  
  // Set realistic ranges based on room type
  switch (roomType) {
    case "flowering":
      baseTemp = getRandomInRange(68, 78);
      baseHumidity = getRandomInRange(40, 55);
      baseCO2 = getRandomInRange(900, 1200);
      baseLightIntensity = getRandomInRange(400, 600);
      break;
    case "vegetative":
      baseTemp = getRandomInRange(70, 82);
      baseHumidity = getRandomInRange(55, 70);
      baseCO2 = getRandomInRange(800, 1400);
      baseLightIntensity = getRandomInRange(200, 400);
      break;
    case "mother":
      baseTemp = getRandomInRange(72, 78);
      baseHumidity = getRandomInRange(60, 70);
      baseCO2 = getRandomInRange(600, 1000);
      baseLightIntensity = getRandomInRange(150, 300);
      break;
    default:
      baseTemp = 75;
      baseHumidity = 60;
      baseCO2 = 1000;
      baseLightIntensity = 300;
  }

  return {
    accountId: 1,
    userId: 4,
    growId: growId || 1, // Use provided growId or default to 1
    temperature: parseFloat(baseTemp.toFixed(1)),
    humidity: parseFloat(baseHumidity.toFixed(1)),
    co2Level: Math.round(baseCO2),
    lightIntensity: Math.round(baseLightIntensity),
    pH: parseFloat(getRandomInRange(5.8, 6.5).toFixed(1)),
    airflow: parseFloat(getRandomInRange(0.5, 2.0).toFixed(1)),
    location: roomName,
    notes: null,
    readingTime: date
  };
}

function generatePlantObservation(growId: number, plantTag: string, date: Date, stage: string) {
  const healthStatuses = ["healthy", "excellent", "good", "fair", "poor"];
  const healthWeights = [0.4, 0.3, 0.2, 0.08, 0.02]; // Most plants healthy
  
  const randomHealth = () => {
    const rand = Math.random();
    let sum = 0;
    for (let i = 0; i < healthWeights.length; i++) {
      sum += healthWeights[i];
      if (rand <= sum) return healthStatuses[i];
    }
    return "healthy";
  };

  const getStageHeight = (stage: string) => {
    switch (stage) {
      case "seedling": return getRandomInRange(5, 15);
      case "vegetative": return getRandomInRange(20, 80);
      case "pre-flowering": return getRandomInRange(40, 120);
      case "flowering": return getRandomInRange(60, 150);
      default: return getRandomInRange(30, 100);
    }
  };

  return {
    accountId: 1,
    userId: 4,
    growId,
    plantTag,
    observationDate: date,
    heightCm: parseFloat(getStageHeight(stage).toFixed(1)),
    healthStatus: randomHealth(),
    notes: `${stage} development progressing normally`,
    leafColor: "green",
    pestIssues: Math.random() < 0.05 ? "minor aphids" : null,
    nutrientDeficiency: Math.random() < 0.03 ? "slight nitrogen deficiency" : null
  };
}

async function seedLargeFacilityData() {
  console.log("🌿 Starting large facility data seeding (5 rooms, 1000 plants)...");

  try {
    // Clear existing data (order matters due to foreign keys)
    await db.delete(replicationSimulations);
    await db.delete(virtualTwins);
    await db.delete(environmentalReadings);
    await db.delete(plantObservations);
    await db.delete(harvests);
    await db.delete(lightingSchedules);
    await db.delete(systemAlerts);
    await db.delete(photosynthesisMetrics);
    await db.delete(grows);

    console.log("✅ Cleared existing data");

    // Create grows for each room
    const createdGrows = [];
    let totalPlants = 0;

    for (const room of roomConfigs) {
      const plantsPerGrow = Math.floor(room.capacity / 2); // 2 grows per room
      
      for (let growNum = 1; growNum <= 2; growNum++) {
        const strain = getRandomStrain();
        const startDate = subDays(new Date(), Math.floor(Math.random() * 120));
        
        const growStage = room.type === "flowering" ? "flowering" : 
                         room.type === "mother" ? "vegetative" : 
                         Math.random() > 0.5 ? "vegetative" : "pre-flowering";

        const [grow] = await db.insert(grows).values({
          accountId: 1,
          userId: 4,
          name: `${strain.name} - ${room.name} #${growNum}`,
          strain: strain.name,
          strainType: strain.type,
          plantCount: plantsPerGrow,
          stage: growStage,
          medium: Math.random() > 0.5 ? "hydroponic" : "soil",
          location: room.name,
          facility: "Main Facility",
          room: room.name,
          startDate,
          expectedHarvestDate: room.type === "flowering" ? 
            addDays(startDate, strain.flowering) : null,
          notes: `Large-scale ${strain.name} cultivation in ${room.name}`
        }).returning();

        createdGrows.push({ ...grow, room: room.name, roomType: room.type, plantCount: plantsPerGrow });
        totalPlants += plantsPerGrow;
        console.log(`🌱 Created grow: ${grow.name} with ${plantsPerGrow} plants`);
      }
    }

    console.log(`📊 Total grows: ${createdGrows.length}, Total plants: ${totalPlants}`);

    // Generate environmental readings (last 30 days, every 4 hours)
    console.log("🌡️ Generating environmental readings...");
    const environmentalData = [];
    
    for (let dayOffset = 30; dayOffset >= 0; dayOffset--) {
      const date = subDays(new Date(), dayOffset);
      
      // 6 readings per day (every 4 hours)
      for (let hour = 0; hour < 24; hour += 4) {
        const readingDate = new Date(date);
        readingDate.setHours(hour, 0, 0, 0);
        
        // Generate readings for each room with associated grows
        for (const room of roomConfigs) {
          const roomGrows = createdGrows.filter(g => g.room === room.name);
          const randomGrow = roomGrows[Math.floor(Math.random() * roomGrows.length)];
          environmentalData.push(generateEnvironmentalReading(room.name, room.type, readingDate, randomGrow?.id));
        }
      }
    }

    // Insert environmental readings in batches
    const batchSize = 100;
    for (let i = 0; i < environmentalData.length; i += batchSize) {
      const batch = environmentalData.slice(i, i + batchSize);
      await db.insert(environmentalReadings).values(batch);
    }
    console.log(`✅ Generated ${environmentalData.length} environmental readings`);

    // Generate plant observations
    console.log("🌿 Generating plant observations...");
    const observationData = [];
    
    for (const grow of createdGrows) {
      // Generate observations for each plant in the grow
      for (let plantNum = 1; plantNum <= grow.plantCount; plantNum++) {
        const plantTag = `${grow.room.replace(' ', '')}-${grow.id}-${plantNum.toString().padStart(3, '0')}`;
        
        // Generate weekly observations for the past 8 weeks
        for (let weekOffset = 8; weekOffset >= 0; weekOffset--) {
          const observationDate = subDays(new Date(), weekOffset * 7);
          observationData.push(generatePlantObservation(grow.id, plantTag, observationDate, grow.stage));
        }
      }
    }

    // Insert plant observations in batches
    for (let i = 0; i < observationData.length; i += batchSize) {
      const batch = observationData.slice(i, i + batchSize);
      await db.insert(plantObservations).values(batch);
    }
    console.log(`✅ Generated ${observationData.length} plant observations`);

    // Generate lighting schedules for each room
    console.log("💡 Generating lighting schedules...");
    const lightingData = [];
    
    for (const room of roomConfigs) {
      const photoperiod = room.type === "flowering" ? "12/12" : "18/6";
      const [onHours, offHours] = photoperiod.split('/').map(Number);
      const roomGrows = createdGrows.filter(g => g.room === room.name);
      const primaryGrow = roomGrows[0]; // Use first grow for lighting schedule
      
      lightingData.push({
        accountId: 1,
        userId: 4,
        growId: primaryGrow?.id || 1,
        name: `${room.name} - ${photoperiod} Schedule`,
        room: room.name,
        lightType: "LED",
        powerWatts: room.capacity * 30, // 30W per plant
        schedule: photoperiod,
        startTime: "06:00",
        endTime: `${6 + onHours}:00`,
        intensity: room.type === "flowering" ? 85 : 70,
        isActive: true,
        notes: `Automated ${photoperiod} lighting for ${room.name}`
      });
    }

    await db.insert(lightingSchedules).values(lightingData);
    console.log(`✅ Generated ${lightingData.length} lighting schedules`);

    // Generate system alerts
    console.log("🚨 Generating system alerts...");
    const alertData = [];
    
    // Generate some realistic alerts for the past week
    for (let dayOffset = 7; dayOffset >= 0; dayOffset--) {
      const date = subDays(new Date(), dayOffset);
      
      // Random alerts (environmental issues, equipment problems)
      if (Math.random() < 0.3) { // 30% chance of alert per day
        const room = roomConfigs[Math.floor(Math.random() * roomConfigs.length)];
        const alertTypes = [
          { type: "environmental", message: "High humidity detected", severity: "medium" },
          { type: "environmental", message: "Temperature spike", severity: "high" },
          { type: "equipment", message: "CO2 sensor calibration needed", severity: "low" },
          { type: "environmental", message: "Low light intensity", severity: "medium" }
        ];
        
        const alert = alertTypes[Math.floor(Math.random() * alertTypes.length)];
        
        alertData.push({
          accountId: 1,
          userId: 4,
          type: alert.type,
          severity: alert.severity,
          message: `${room.name}: ${alert.message}`,
          location: room.name,
          isResolved: Math.random() > 0.3, // 70% resolved
          createdAt: date,
          resolvedAt: Math.random() > 0.3 ? addDays(date, 1) : null
        });
      }
    }

    if (alertData.length > 0) {
      await db.insert(systemAlerts).values(alertData);
    }
    console.log(`✅ Generated ${alertData.length} system alerts`);

    // Skip photosynthesis metrics for now - complex schema requirements
    console.log("🌞 Skipping photosynthesis metrics (complex schema requirements)...");

    // Generate harvest data for completed grows
    console.log("🌾 Generating harvest data...");
    const harvestData = [];
    
    // Create some completed harvests (about 20% of grows)
    const completedGrows = createdGrows.filter(() => Math.random() < 0.2);
    
    for (const grow of completedGrows) {
      const strain = cannabisStrains.find(s => s.name === grow.strain) || cannabisStrains[0];
      // Calculate realistic yields per plant (grams)
      const yieldPerPlant = getRandomInRange(15, 45); // 15-45g per plant realistic indoor
      const totalYield = yieldPerPlant * Math.min(grow.plantCount, 50); // Cap at 50 plants for calculation
      
      harvestData.push({
        accountId: 1,
        userId: 4,
        growId: grow.id,
        strain: strain.name,
        harvestDate: addDays(new Date(grow.startDate), strain.flowering),
        wetWeight: parseFloat((totalYield * 4).toFixed(1)), // Wet weight ~4x dry
        dryWeight: parseFloat(totalYield.toFixed(1)),
        trimWaste: parseFloat((totalYield * 0.15).toFixed(1)), // 15% trim waste
        qualityGrade: Math.random() > 0.8 ? "premium" : Math.random() > 0.5 ? "top-shelf" : "mid-grade",
        thcContent: parseFloat(getRandomInRange(15, 25).toFixed(1)),
        cbdContent: parseFloat(getRandomInRange(0.1, 2.0).toFixed(1)),
        terpeneProfile: "Myrcene, Limonene, Pinene",
        notes: `Successful harvest of ${strain.name} - excellent quality`
      });
    }

    if (harvestData.length > 0) {
      await db.insert(harvests).values(harvestData);
    }
    console.log(`✅ Generated ${harvestData.length} harvest records`);

    console.log(`
🎉 Large facility data seeding completed successfully!

📊 Data Summary:
- Rooms: ${roomConfigs.length}
- Grows: ${createdGrows.length}
- Total Plants: ${totalPlants}
- Environmental Readings: ${environmentalData.length}
- Plant Observations: ${observationData.length}
- Lighting Schedules: ${lightingData.length}
- System Alerts: ${alertData.length}
- Photosynthesis Metrics: 0 (skipped)
- Harvest Records: ${harvestData.length}

🌿 The RAG system now has substantial real-world data to work with!
    `);

  } catch (error) {
    console.error("❌ Error seeding large facility data:", error);
    throw error;
  }
}

// Run the seeding
seedLargeFacilityData()
  .then(() => {
    console.log("✅ Seeding completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  });