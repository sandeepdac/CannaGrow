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

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  grows: many(grows),
  alerts: many(systemAlerts),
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
