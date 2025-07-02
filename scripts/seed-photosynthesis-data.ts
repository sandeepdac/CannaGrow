import { db } from "../server/db";
import { 
  parReadings, 
  dliCalculations, 
  photosynthesisMetrics, 
  grows 
} from "../shared/schema";

async function seedPhotosynthesisData() {
  try {
    console.log("Starting photosynthesis data seeding...");

    // Get first few grows to attach photosynthesis data to
    const existingGrows = await db.select().from(grows).limit(3);
    
    if (existingGrows.length === 0) {
      console.log("No grows found. Please seed grow data first.");
      return;
    }

    console.log(`Found ${existingGrows.length} grows for photosynthesis data`);

    // Generate PAR readings for the last 7 days
    const parData = [];
    const now = new Date();
    
    for (let day = 0; day < 7; day++) {
      for (let hour = 6; hour < 20; hour++) { // Only during light hours
        const timestamp = new Date(now);
        timestamp.setDate(timestamp.getDate() - day);
        timestamp.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
        
        existingGrows.forEach((grow, growIndex) => {
          const rooms = ['Room-A', 'Room-B', 'Room-C'];
          const zones = ['canopy-top', 'canopy-middle', 'canopy-bottom'];
          
          rooms.forEach((room, roomIndex) => {
            zones.forEach((zone, zoneIndex) => {
              // Simulate realistic PAR values based on zone
              let basePar;
              switch (zone) {
                case 'canopy-top':
                  basePar = 800 + Math.random() * 200; // 800-1000 μmol/m²/s
                  break;
                case 'canopy-middle':
                  basePar = 600 + Math.random() * 150; // 600-750 μmol/m²/s
                  break;
                case 'canopy-bottom':
                  basePar = 300 + Math.random() * 200; // 300-500 μmol/m²/s
                  break;
                default:
                  basePar = 500;
              }
              
              // Add some variation based on time of day
              const timeVariation = Math.sin((hour - 6) / 14 * Math.PI) * 0.3 + 0.7;
              const finalPar = basePar * timeVariation;
              
              parData.push({
                accountId: 1,
                userId: 4, // admin user
                growId: grow.id,
                roomId: room,
                zone: zone,
                parValue: finalPar.toFixed(2),
                lightIntensity: (Math.random() * 20 + 80).toFixed(2), // 80-100%
                distance: (25 + Math.random() * 15).toFixed(1), // 25-40cm
                timestamp: timestamp,
              });
            });
          });
        });
      }
    }

    console.log(`Generated ${parData.length} PAR readings`);
    
    // Insert PAR readings in batches
    const batchSize = 100;
    for (let i = 0; i < parData.length; i += batchSize) {
      const batch = parData.slice(i, i + batchSize);
      await db.insert(parReadings).values(batch);
    }

    // Generate DLI calculations for the last 7 days
    const dliData = [];
    for (let day = 0; day < 7; day++) {
      const date = new Date(now);
      date.setDate(date.getDate() - day);
      date.setHours(12, 0, 0, 0); // Noon calculation
      
      existingGrows.forEach((grow) => {
        const rooms = ['Room-A', 'Room-B', 'Room-C'];
        
        rooms.forEach((room) => {
          const photoperiod = 12; // 12-hour light cycle for flowering
          const avgPar = 650 + Math.random() * 100; // 650-750 avg PAR
          const dliValue = (avgPar * photoperiod * 3600) / 1000000; // Convert to mol/m²/day
          
          // Strain-specific optimal DLI
          let strainOptimalDli;
          switch (grow.strain) {
            case 'OG Kush':
              strainOptimalDli = 38;
              break;
            case 'Blue Dream':
              strainOptimalDli = 42;
              break;
            case 'Northern Lights':
              strainOptimalDli = 35;
              break;
            default:
              strainOptimalDli = 38;
          }
          
          const efficiency = (dliValue / strainOptimalDli) * 100;
          
          dliData.push({
            accountId: 1,
            userId: 4,
            growId: grow.id,
            roomId: room,
            date: date,
            dliValue: dliValue.toFixed(2),
            photoperiod: photoperiod.toFixed(2),
            avgPar: avgPar.toFixed(2),
            strainOptimalDli: strainOptimalDli.toFixed(2),
            efficiency: Math.min(efficiency, 105).toFixed(2), // Cap at 105%
          });
        });
      });
    }

    console.log(`Generated ${dliData.length} DLI calculations`);
    await db.insert(dliCalculations).values(dliData);

    // Generate PES metrics for the last 24 hours
    const pesData = [];
    for (let hour = 0; hour < 24; hour++) {
      const timestamp = new Date(now);
      timestamp.setHours(timestamp.getHours() - hour, Math.floor(Math.random() * 60), 0, 0);
      
      existingGrows.forEach((grow) => {
        // Simulate realistic PES components
        const parConsistency = 85 + Math.random() * 15; // 85-100
        const vpdAlignment = 75 + Math.random() * 20; // 75-95
        const co2Availability = 80 + Math.random() * 15; // 80-95
        const leafTemperature = 22 + Math.random() * 6; // 22-28°C
        
        // Calculate composite PES score
        const pesScore = (parConsistency + vpdAlignment + co2Availability) / 3;
        const leafTempOptimal = leafTemperature >= 24 && leafTemperature <= 26;
        
        pesData.push({
          accountId: 1,
          userId: 4,
          growId: grow.id,
          timestamp: timestamp,
          pesScore: pesScore.toFixed(2),
          parConsistency: parConsistency.toFixed(2),
          vpdAlignment: vpdAlignment.toFixed(2),
          co2Availability: co2Availability.toFixed(2),
          leafTemperature: leafTemperature.toFixed(2),
          leafTempOptimal: leafTempOptimal,
          notes: hour % 6 === 0 ? 'Automated measurement' : null,
        });
      });
    }

    console.log(`Generated ${pesData.length} PES metrics`);
    await db.insert(photosynthesisMetrics).values(pesData);

    console.log("Photosynthesis data seeding completed successfully!");
    console.log(`Summary:
    - PAR Readings: ${parData.length}
    - DLI Calculations: ${dliData.length}
    - PES Metrics: ${pesData.length}`);

  } catch (error) {
    console.error("Error seeding photosynthesis data:", error);
    throw error;
  }
}

// Run seeding immediately
seedPhotosynthesisData()
  .then(() => {
    console.log("Photosynthesis seeding completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Photosynthesis seeding failed:", error);
    process.exit(1);
  });

export { seedPhotosynthesisData };