import { db } from "../server/db";
import { harvestBatches } from "../shared/schema";

async function seedHarvestBatches() {
  console.log("Seeding harvest batches...");

  const sampleBatches = [
    {
      accountId: 1,
      userId: 4,
      growId: 116, // Link to Northern Lights grow
      batchNumber: "HB-2025-001",
      strain: "Northern Lights", 
      plantCount: 48,
      harvestDate: new Date("2025-01-15"),
      room: "Flower Room A",
      section: "A1",
      wetWeight: 2450.50,
      dryWeight: 612.63,
      trimmedWeight: 551.37,
      usableWeight: 490.24,
      wasteWeight: 61.13,
      moistureContent: 11.2,
      quality: "Premium",
      thcContent: 22.8,
      cbdContent: 0.8,
      harvestTechnician: "John Smith",
      status: "completed"
    },
    {
      accountId: 1,
      userId: 4,
      growId: 117, // Link to second Northern Lights grow
      batchNumber: "HB-2025-002",
      strain: "Northern Lights",
      plantCount: 36,
      harvestDate: new Date("2025-01-22"),
      room: "Flower Room A",
      section: "A2", 
      wetWeight: 3200.8,
      dryWeight: 800.2,
      trimmedWeight: 720.18,
      usableWeight: 648.16,
      wasteWeight: 72.02,
      moistureContent: 10.8,
      quality: "Premium",
      thcContent: 22.8,
      cbdContent: 0.9,
      harvestTechnician: "Sarah Johnson",
      status: "completed"
    },
    {
      accountId: 1,
      userId: 4,
      growId: 118, // Link to AK-47 grow
      batchNumber: "HB-2025-003",
      strain: "AK-47",
      plantCount: 42,
      harvestDate: new Date("2025-02-01"),
      room: "Flower Room B",
      section: "B1",
      wetWeight: 2850.5,
      dryWeight: 712.6,
      trimmedWeight: 641.34,
      usableWeight: 577.21,
      wasteWeight: 64.13,
      moistureContent: 12.1,
      quality: "Premium",
      thcContent: 24.2,
      cbdContent: 0.8,
      harvestTechnician: "Mike Davis",
      status: "completed"
    }
  ];

  try {
    // Insert harvest batches
    for (const batch of sampleBatches) {
      await db.insert(harvestBatches).values(batch);
    }

    console.log(`✅ Successfully seeded ${sampleBatches.length} harvest batches`);
  } catch (error) {
    console.error("❌ Error seeding harvest batches:", error);
  }
}

// Auto-run when called directly
seedHarvestBatches()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

export { seedHarvestBatches };