import { db } from "../server/db";
import { complianceEvents, coaTests, cultivationMetrics, cultivationCosts, batchFinancials, harvests } from "../shared/schema";
import { eq } from "drizzle-orm";

async function seedKPIData() {
  console.log("Seeding KPI data...");

  const mockUserId = 3; // Using existing user from main seed data

  // Get existing harvests to link to our financial data
  const existingHarvests = await db.select().from(harvests).where(eq(harvests.userId, mockUserId));

  // Seed compliance events
  const complianceEventsData = [
    {
      userId: mockUserId,
      growId: 14,
      eventType: 'plant_tag',
      metrcTag: 'TAG001234',
      status: 'completed',
      submittedAt: new Date('2024-12-01'),
      completedAt: new Date('2024-12-02'),
      notes: 'Metrc tag successfully applied and logged'
    },
    {
      userId: mockUserId,
      growId: 15,
      eventType: 'plant_tag',
      metrcTag: 'TAG001235',
      status: 'completed',
      submittedAt: new Date('2024-12-02'),
      completedAt: new Date('2024-12-03'),
      notes: 'Metrc tag applied'
    },
    {
      userId: mockUserId,
      growId: 16,
      eventType: 'regulatory_submission',
      status: 'pending',
      submittedAt: new Date('2024-12-05'),
      notes: 'Batch testing submission pending approval'
    },
    {
      userId: mockUserId,
      growId: 17,
      eventType: 'batch_test',
      status: 'completed',
      submittedAt: new Date('2024-11-28'),
      completedAt: new Date('2024-12-01'),
      notes: 'COA received from Green Labs'
    }
  ];

  for (const event of complianceEventsData) {
    await db.insert(complianceEvents).values(event);
  }

  // Seed COA tests
  const coaTestsData = [
    {
      userId: mockUserId,
      harvestId: existingHarvests[0]?.id || 1,
      labName: 'Green Scientific Labs',
      sampleSubmittedAt: new Date('2024-11-28'),
      resultsReceivedAt: new Date('2024-12-01'),
      thcPercent: '24.50',
      cbdPercent: '0.30',
      moisturePercent: '8.2',
      pesticidesPass: true,
      microbialsPass: true,
      heavyMetalsPass: true,
      status: 'passed'
    },
    {
      userId: mockUserId,
      harvestId: existingHarvests[1]?.id || 2,
      labName: 'Cannabis Testing Laboratory',
      sampleSubmittedAt: new Date('2024-12-02'),
      resultsReceivedAt: new Date('2024-12-05'),
      thcPercent: '26.80',
      cbdPercent: '0.15',
      moisturePercent: '7.9',
      pesticidesPass: true,
      microbialsPass: true,
      heavyMetalsPass: true,
      status: 'passed'
    },
    {
      userId: mockUserId,
      harvestId: existingHarvests[2]?.id || 3,
      labName: 'Green Scientific Labs',
      sampleSubmittedAt: new Date('2024-12-03'),
      thcPercent: null,
      cbdPercent: null,
      moisturePercent: null,
      pesticidesPass: null,
      microbialsPass: null,
      heavyMetalsPass: null,
      status: 'pending'
    }
  ];

  for (const test of coaTestsData) {
    await db.insert(coaTests).values(test);
  }

  // Seed cultivation metrics
  const cultivationMetricsData = [
    // Grams per square foot metrics
    { userId: mockUserId, growId: 14, metricType: 'grams_per_sqft', value: '52.3', unit: 'grams', recordedAt: new Date('2024-11-15') },
    { userId: mockUserId, growId: 15, metricType: 'grams_per_sqft', value: '48.7', unit: 'grams', recordedAt: new Date('2024-11-20') },
    { userId: mockUserId, growId: 16, metricType: 'grams_per_sqft', value: '55.1', unit: 'grams', recordedAt: new Date('2024-11-25') },
    
    // Grams per kWh metrics
    { userId: mockUserId, growId: 14, metricType: 'grams_per_kwh', value: '1.4', unit: 'grams', recordedAt: new Date('2024-11-15') },
    { userId: mockUserId, growId: 15, metricType: 'grams_per_kwh', value: '1.6', unit: 'grams', recordedAt: new Date('2024-11-20') },
    { userId: mockUserId, growId: 16, metricType: 'grams_per_kwh', value: '1.5', unit: 'grams', recordedAt: new Date('2024-11-25') },
    
    // Wet to dry loss metrics
    { userId: mockUserId, growId: 14, metricType: 'wet_to_dry_loss', value: '72.5', unit: 'percent', recordedAt: new Date('2024-11-15') },
    { userId: mockUserId, growId: 15, metricType: 'wet_to_dry_loss', value: '74.2', unit: 'percent', recordedAt: new Date('2024-11-20') },
    { userId: mockUserId, growId: 16, metricType: 'wet_to_dry_loss', value: '71.8', unit: 'percent', recordedAt: new Date('2024-11-25') },
    
    // Days to harvest metrics
    { userId: mockUserId, growId: 14, metricType: 'days_to_harvest', value: '68', unit: 'days', recordedAt: new Date('2024-11-15') },
    { userId: mockUserId, growId: 15, metricType: 'days_to_harvest', value: '72', unit: 'days', recordedAt: new Date('2024-11-20') },
    { userId: mockUserId, growId: 16, metricType: 'days_to_harvest', value: '70', unit: 'days', recordedAt: new Date('2024-11-25') },
    
    // Trimming efficiency metrics
    { userId: mockUserId, growId: 14, metricType: 'trimming_efficiency', value: '28.5', unit: 'grams_per_hour', recordedAt: new Date('2024-11-15') },
    { userId: mockUserId, growId: 15, metricType: 'trimming_efficiency', value: '32.1', unit: 'grams_per_hour', recordedAt: new Date('2024-11-20') },
    { userId: mockUserId, growId: 16, metricType: 'trimming_efficiency', value: '29.8', unit: 'grams_per_hour', recordedAt: new Date('2024-11-25') }
  ];

  for (const metric of cultivationMetricsData) {
    await db.insert(cultivationMetrics).values(metric);
  }

  // Seed cultivation costs
  const cultivationCostsData = [
    { userId: mockUserId, growId: 14, costCategory: 'labor', amount: '2850.00', description: 'Cultivation labor - November', vendor: 'Internal', invoiceDate: new Date('2024-11-30') },
    { userId: mockUserId, growId: 14, costCategory: 'energy', amount: '1420.00', description: 'Electricity - November', vendor: 'Power Company', invoiceDate: new Date('2024-11-30') },
    { userId: mockUserId, growId: 14, costCategory: 'nutrients', amount: '680.00', description: 'Nutrients and supplements', vendor: 'GrowMore Nutrients', invoiceDate: new Date('2024-11-15') },
    { userId: mockUserId, growId: 14, costCategory: 'testing', amount: '320.00', description: 'COA testing fees', vendor: 'Green Scientific Labs', invoiceDate: new Date('2024-12-01') },
    
    { userId: mockUserId, growId: 15, costCategory: 'labor', amount: '2950.00', description: 'Cultivation labor - December', vendor: 'Internal', invoiceDate: new Date('2024-12-31') },
    { userId: mockUserId, growId: 15, costCategory: 'energy', amount: '1380.00', description: 'Electricity - December', vendor: 'Power Company', invoiceDate: new Date('2024-12-31') },
    { userId: mockUserId, growId: 15, costCategory: 'nutrients', amount: '720.00', description: 'Nutrients and supplements', vendor: 'GrowMore Nutrients', invoiceDate: new Date('2024-12-15') },
    { userId: mockUserId, growId: 15, costCategory: 'equipment', amount: '450.00', description: 'LED light replacement', vendor: 'Hydro Supply Co', invoiceDate: new Date('2024-12-10') },
    
    { userId: mockUserId, growId: 16, costCategory: 'labor', amount: '2700.00', description: 'Cultivation labor - January', vendor: 'Internal', invoiceDate: new Date('2025-01-31') },
    { userId: mockUserId, growId: 16, costCategory: 'energy', amount: '1450.00', description: 'Electricity - January', vendor: 'Power Company', invoiceDate: new Date('2025-01-31') },
    { userId: mockUserId, growId: 16, costCategory: 'nutrients', amount: '650.00', description: 'Nutrients and supplements', vendor: 'GrowMore Nutrients', invoiceDate: new Date('2025-01-15') }
  ];

  for (const cost of cultivationCostsData) {
    await db.insert(cultivationCosts).values(cost);
  }

  // Seed batch financials
  const batchFinancialsData = [
    {
      userId: mockUserId,
      harvestId: existingHarvests[0]?.id || 1,
      totalCost: '5270.00',
      laborCost: '2850.00',
      energyCost: '1420.00',
      nutrientCost: '680.00',
      testingCost: '320.00',
      otherCost: '0.00',
      salePrice: '12800.00',
      costPerGram: '2.35',
      grossMargin: '58.8'
    },
    {
      userId: mockUserId,
      harvestId: existingHarvests[1]?.id || 2,
      totalCost: '5500.00',
      laborCost: '2950.00',
      energyCost: '1380.00',
      nutrientCost: '720.00',
      testingCost: '0.00',
      otherCost: '450.00',
      salePrice: '13400.00',
      costPerGram: '2.42',
      grossMargin: '59.0'
    },
    {
      userId: mockUserId,
      harvestId: existingHarvests[2]?.id || 3,
      totalCost: '4800.00',
      laborCost: '2700.00',
      energyCost: '1450.00',
      nutrientCost: '650.00',
      testingCost: '0.00',
      otherCost: '0.00',
      salePrice: '11900.00',
      costPerGram: '2.28',
      grossMargin: '59.7'
    }
  ];

  for (const financial of batchFinancialsData) {
    await db.insert(batchFinancials).values(financial);
  }

  console.log("KPI data seeded successfully!");
}

// Import statement fix
import { eq } from "drizzle-orm";

seedKPIData().catch(console.error);