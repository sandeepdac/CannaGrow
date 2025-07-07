import { db } from "../server/db";
import { harvestBatches } from "../shared/schema";

async function seedHarvestBatches() {
  console.log("Seeding harvest batches...");

  const sampleBatches = [
    {
      accountId: 1,
      userId: 4,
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
      batchNumber: "HB-2025-002",
      strain: "Blue Dream",
      plantCount: 36,
      harvestDate: new Date("2025-01-22"),
      room: "Flower Room B",
      section: "B2", 
      wetWeight: 1890.25,
      dryWeight: 472.56,
      trimmedWeight: 425.30,
      usableWeight: 382.77,
      wasteWeight: 42.53,
      moistureContent: 10.8,
      quality: "Good",
      thcContent: 20.4,
      cbdContent: 1.2,
      harvestTechnician: "Sarah Johnson",
      status: "completed"
    },
    {
      accountId: 1,
      userId: 4,
      batchNumber: "HB-2025-003",
      strain: "OG Kush",
      plantCount: 60,
      harvestDate: new Date("2025-02-01"),
      room: "Flower Room A",
      section: "A2",
      wetWeight: 3120.75,
      dryWeight: 780.19,
      trimmedWeight: 702.17,
      usableWeight: 631.95,
      wasteWeight: 70.22,
      moistureContent: 12.1,
      quality: "Premium",
      thcContent: 24.2,
      cbdContent: 0.6,
      harvestTechnician: "Mike Davis",
      status: "completed"
    },
    {
      accountId: 1,
      userId: 4,
      batchNumber: "HB-2025-004",
      strain: "Girl Scout Cookies",
      plantCount: 24,
      harvestDate: new Date("2025-02-15"),
      room: "Flower Room B",
      section: "B1",
      wetWeight: 1456.80,
      dryWeight: 364.20,
      trimmedWeight: 327.78,
      usableWeight: 295.00,
      wasteWeight: 32.78,
      moistureContent: 9.5,
      quality: "Premium",
      thcContent: 26.1,
      cbdContent: 0.4,
      harvestTechnician: "Lisa Wong",
      status: "completed"
    },
    {
      accountId: 1,
      userId: 4,
      batchNumber: "HB-2025-005",
      strain: "AK-47",
      plantCount: 42,
      harvestDate: new Date("2025-03-01"),
      room: "Flower Room A",
      section: "A3",
      wetWeight: 2234.60,
      dryWeight: 558.65,
      trimmedWeight: 502.79,
      usableWeight: 452.51,
      wasteWeight: 50.28,
      moistureContent: 11.8,
      quality: "Good",
      thcContent: 21.7,
      cbdContent: 0.9,
      harvestTechnician: "Tom Chen",
      status: "active"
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