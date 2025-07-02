import { pgTable, text, serial, integer, decimal, timestamp, boolean, json } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  role: text("role").default("grower"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const grows = pgTable("grows", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  strain: text("strain").notNull(),
  stage: text("stage").notNull(), // seedling, vegetative, flowering, harvest
  plantCount: integer("plant_count").notNull(),
  startDate: timestamp("start_date").notNull(),
  expectedHarvestDate: timestamp("expected_harvest_date"),
  room: text("room").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const environmentalReadings = pgTable("environmental_readings", {
  id: serial("id").primaryKey(),
  growId: integer("grow_id").notNull(),
  temperature: decimal("temperature", { precision: 4, scale: 1 }),
  humidity: decimal("humidity", { precision: 4, scale: 1 }),
  co2Level: integer("co2_level"),
  lightIntensity: integer("light_intensity"),
  ph: decimal("ph", { precision: 3, scale: 1 }),
  airflow: decimal("airflow", { precision: 5, scale: 2 }),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const harvests = pgTable("harvests", {
  id: serial("id").primaryKey(),
  growId: integer("grow_id").notNull(),
  strain: text("strain").notNull(),
  harvestDate: timestamp("harvest_date").notNull(),
  wetWeight: decimal("wet_weight", { precision: 6, scale: 2 }),
  dryWeight: decimal("dry_weight", { precision: 6, scale: 2 }),
  quality: text("quality"), // Premium, Good, Fair, Poor
  thcContent: decimal("thc_content", { precision: 4, scale: 2 }),
  cbdContent: decimal("cbd_content", { precision: 4, scale: 2 }),
  wastage: decimal("wastage", { precision: 6, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const lightingSchedules = pgTable("lighting_schedules", {
  id: serial("id").primaryKey(),
  growId: integer("grow_id").notNull(),
  name: text("name").notNull(),
  schedule: json("schedule"), // JSON array of time periods with intensity
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const plantObservations = pgTable("plant_observations", {
  id: serial("id").primaryKey(),
  growId: integer("grow_id").notNull(),
  observationDate: timestamp("observation_date").defaultNow(),
  healthStatus: text("health_status"), // Excellent, Good, Fair, Poor, Critical
  height: decimal("height", { precision: 5, scale: 2 }),
  notes: text("notes"),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const systemAlerts = pgTable("system_alerts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // warning, error, info, success
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Compliance tracking tables
export const complianceEvents = pgTable("compliance_events", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  growId: integer("grow_id").references(() => grows.id),
  eventType: text("event_type").notNull(), // 'plant_tag', 'batch_test', 'regulatory_submission'
  metrcTag: text("metrc_tag"),
  status: text("status").notNull().default('pending'), // 'pending', 'completed', 'failed'
  submittedAt: timestamp("submitted_at"),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const coaTests = pgTable("coa_tests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  harvestId: integer("harvest_id").notNull().references(() => harvests.id),
  labName: text("lab_name").notNull(),
  sampleSubmittedAt: timestamp("sample_submitted_at").notNull(),
  resultsReceivedAt: timestamp("results_received_at"),
  thcPercent: decimal("thc_percent", { precision: 5, scale: 2 }),
  cbdPercent: decimal("cbd_percent", { precision: 5, scale: 2 }),
  moisturePercent: decimal("moisture_percent", { precision: 5, scale: 2 }),
  pesticidesPass: boolean("pesticides_pass"),
  microbialsPass: boolean("microbials_pass"),
  heavyMetalsPass: boolean("heavy_metals_pass"),
  status: text("status").notNull().default('pending'), // 'pending', 'passed', 'failed'
  createdAt: timestamp("created_at").defaultNow(),
});

// Cultivation efficiency tracking
export const cultivationMetrics = pgTable("cultivation_metrics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  growId: integer("grow_id").notNull().references(() => grows.id),
  metricType: text("metric_type").notNull(), // 'harvest_yield', 'energy_usage', 'trimming_session'
  value: decimal("value", { precision: 10, scale: 4 }).notNull(),
  unit: text("unit").notNull(), // 'grams', 'kwh', 'hours', 'sqft'
  period: text("period"), // 'daily', 'weekly', 'total'
  recordedAt: timestamp("recorded_at").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Financial tracking
export const cultivationCosts = pgTable("cultivation_costs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  growId: integer("grow_id").references(() => grows.id),
  costCategory: text("cost_category").notNull(), // 'labor', 'energy', 'nutrients', 'equipment', 'testing'
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  vendor: text("vendor"),
  invoiceDate: timestamp("invoice_date"),
  period: text("period").default('one-time'), // 'one-time', 'monthly', 'per-harvest'
  createdAt: timestamp("created_at").defaultNow(),
});

export const batchFinancials = pgTable("batch_financials", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  harvestId: integer("harvest_id").notNull().references(() => harvests.id),
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).notNull(),
  laborCost: decimal("labor_cost", { precision: 10, scale: 2 }).default('0'),
  energyCost: decimal("energy_cost", { precision: 10, scale: 2 }).default('0'),
  nutrientCost: decimal("nutrient_cost", { precision: 10, scale: 2 }).default('0'),
  testingCost: decimal("testing_cost", { precision: 10, scale: 2 }).default('0'),
  otherCost: decimal("other_cost", { precision: 10, scale: 2 }).default('0'),
  salePrice: decimal("sale_price", { precision: 10, scale: 2 }),
  costPerGram: decimal("cost_per_gram", { precision: 8, scale: 4 }),
  grossMargin: decimal("gross_margin", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  grows: many(grows),
  alerts: many(systemAlerts),
  complianceEvents: many(complianceEvents),
  coaTests: many(coaTests),
  cultivationMetrics: many(cultivationMetrics),
  cultivationCosts: many(cultivationCosts),
  batchFinancials: many(batchFinancials),
}));

export const growsRelations = relations(grows, ({ one, many }) => ({
  user: one(users, {
    fields: [grows.userId],
    references: [users.id],
  }),
  environmentalReadings: many(environmentalReadings),
  harvests: many(harvests),
  lightingSchedules: many(lightingSchedules),
  plantObservations: many(plantObservations),
}));

export const environmentalReadingsRelations = relations(environmentalReadings, ({ one }) => ({
  grow: one(grows, {
    fields: [environmentalReadings.growId],
    references: [grows.id],
  }),
}));

export const harvestsRelations = relations(harvests, ({ one }) => ({
  grow: one(grows, {
    fields: [harvests.growId],
    references: [grows.id],
  }),
}));

export const lightingSchedulesRelations = relations(lightingSchedules, ({ one }) => ({
  grow: one(grows, {
    fields: [lightingSchedules.growId],
    references: [grows.id],
  }),
}));

export const plantObservationsRelations = relations(plantObservations, ({ one }) => ({
  grow: one(grows, {
    fields: [plantObservations.growId],
    references: [grows.id],
  }),
}));

export const systemAlertsRelations = relations(systemAlerts, ({ one }) => ({
  user: one(users, {
    fields: [systemAlerts.userId],
    references: [users.id],
  }),
}));

export const complianceEventsRelations = relations(complianceEvents, ({ one }) => ({
  user: one(users, {
    fields: [complianceEvents.userId],
    references: [users.id],
  }),
  grow: one(grows, {
    fields: [complianceEvents.growId],
    references: [grows.id],
  }),
}));

export const coaTestsRelations = relations(coaTests, ({ one }) => ({
  user: one(users, {
    fields: [coaTests.userId],
    references: [users.id],
  }),
  harvest: one(harvests, {
    fields: [coaTests.harvestId],
    references: [harvests.id],
  }),
}));

export const cultivationMetricsRelations = relations(cultivationMetrics, ({ one }) => ({
  user: one(users, {
    fields: [cultivationMetrics.userId],
    references: [users.id],
  }),
  grow: one(grows, {
    fields: [cultivationMetrics.growId],
    references: [grows.id],
  }),
}));

export const cultivationCostsRelations = relations(cultivationCosts, ({ one }) => ({
  user: one(users, {
    fields: [cultivationCosts.userId],
    references: [users.id],
  }),
  grow: one(grows, {
    fields: [cultivationCosts.growId],
    references: [grows.id],
  }),
}));

export const batchFinancialsRelations = relations(batchFinancials, ({ one }) => ({
  user: one(users, {
    fields: [batchFinancials.userId],
    references: [users.id],
  }),
  harvest: one(harvests, {
    fields: [batchFinancials.harvestId],
    references: [harvests.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertGrowSchema = createInsertSchema(grows).omit({
  id: true,
  createdAt: true,
});

export const insertEnvironmentalReadingSchema = createInsertSchema(environmentalReadings).omit({
  id: true,
  timestamp: true,
});

export const insertHarvestSchema = createInsertSchema(harvests).omit({
  id: true,
  createdAt: true,
});

export const insertLightingScheduleSchema = createInsertSchema(lightingSchedules).omit({
  id: true,
  createdAt: true,
});

export const insertPlantObservationSchema = createInsertSchema(plantObservations).omit({
  id: true,
  createdAt: true,
});

export const insertSystemAlertSchema = createInsertSchema(systemAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertComplianceEventSchema = createInsertSchema(complianceEvents).omit({
  id: true,
  createdAt: true,
});

export const insertCoaTestSchema = createInsertSchema(coaTests).omit({
  id: true,
  createdAt: true,
});

export const insertCultivationMetricSchema = createInsertSchema(cultivationMetrics).omit({
  id: true,
  createdAt: true,
});

export const insertCultivationCostSchema = createInsertSchema(cultivationCosts).omit({
  id: true,
  createdAt: true,
});

export const insertBatchFinancialSchema = createInsertSchema(batchFinancials).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Grow = typeof grows.$inferSelect;
export type InsertGrow = z.infer<typeof insertGrowSchema>;

export type EnvironmentalReading = typeof environmentalReadings.$inferSelect;
export type InsertEnvironmentalReading = z.infer<typeof insertEnvironmentalReadingSchema>;

export type Harvest = typeof harvests.$inferSelect;
export type InsertHarvest = z.infer<typeof insertHarvestSchema>;

export type LightingSchedule = typeof lightingSchedules.$inferSelect;
export type InsertLightingSchedule = z.infer<typeof insertLightingScheduleSchema>;

export type PlantObservation = typeof plantObservations.$inferSelect;
export type InsertPlantObservation = z.infer<typeof insertPlantObservationSchema>;

export type SystemAlert = typeof systemAlerts.$inferSelect;
export type InsertSystemAlert = z.infer<typeof insertSystemAlertSchema>;

export type ComplianceEvent = typeof complianceEvents.$inferSelect;
export type InsertComplianceEvent = z.infer<typeof insertComplianceEventSchema>;

export type CoaTest = typeof coaTests.$inferSelect;
export type InsertCoaTest = z.infer<typeof insertCoaTestSchema>;

export type CultivationMetric = typeof cultivationMetrics.$inferSelect;
export type InsertCultivationMetric = z.infer<typeof insertCultivationMetricSchema>;

export type CultivationCost = typeof cultivationCosts.$inferSelect;
export type InsertCultivationCost = z.infer<typeof insertCultivationCostSchema>;

export type BatchFinancial = typeof batchFinancials.$inferSelect;
export type InsertBatchFinancial = z.infer<typeof insertBatchFinancialSchema>;
