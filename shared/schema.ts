import { pgTable, text, varchar, serial, integer, decimal, timestamp, boolean, json, jsonb, unique } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Multi-tenant account structure
export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Company/organization name
  slug: text("slug").notNull().unique(), // URL-friendly identifier
  subscriptionTier: text("subscription_tier").default("free"), // free, pro, enterprise
  subscriptionStatus: text("subscription_status").default("active"), // active, suspended, cancelled
  maxUsers: integer("max_users").default(1),
  maxRooms: integer("max_rooms").default(2),
  maxPlants: integer("max_plants").default(100),
  billingEmail: text("billing_email"),
  stripeCustomerId: text("stripe_customer_id"),
  trialEndsAt: timestamp("trial_ends_at"),
  subscriptionEndsAt: timestamp("subscription_ends_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  username: text("username").notNull().unique(),
  password: text("password"), // nullable for OAuth users
  email: text("email").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  role: text("role").default("user"), // super_admin, account_admin, grower, qa, trimmer, viewer
  permissions: json("permissions").$type<string[]>().default([]), // granular permissions array
  isActive: boolean("is_active").default(true),
  isEmailVerified: boolean("is_email_verified").default(false),
  emailVerificationToken: text("email_verification_token"),
  passwordResetToken: text("password_reset_token"),
  passwordResetExpires: timestamp("password_reset_expires"),
  // OAuth fields
  oauthProvider: text("oauth_provider"), // 'google', 'github', 'microsoft', null for regular signup
  oauthId: text("oauth_id"), // external OAuth user ID
  profileImageUrl: text("profile_image_url"), // from OAuth or uploaded
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// OAuth accounts for linking multiple providers
export const oauthAccounts = pgTable("oauth_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  provider: text("provider").notNull(), // 'google', 'github', 'microsoft'
  providerAccountId: text("provider_account_id").notNull(), // OAuth provider's user ID
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  tokenType: text("token_type"),
  scope: text("scope"),
  idToken: text("id_token"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Email verification and password reset tokens
export const verificationTokens = pgTable("verification_tokens", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  token: text("token").notNull().unique(),
  type: text("type").notNull(), // 'email_verification', 'password_reset'
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Invitation system for team management
export const invitations = pgTable("invitations", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull(),
  permissions: json("permissions").$type<string[]>().default([]),
  invitedBy: integer("invited_by").notNull(), // userId
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  acceptedAt: timestamp("accepted_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subscription plans and billing
export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Free, Pro, Enterprise
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  billingInterval: text("billing_interval").notNull(), // monthly, yearly
  features: json("features").$type<string[]>().default([]),
  maxUsers: integer("max_users"),
  maxRooms: integer("max_rooms"),
  maxPlants: integer("max_plants"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Activity logs for audit trail
export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  userId: integer("user_id").notNull(),
  action: text("action").notNull(), // login, create_grow, update_plant, etc.
  entityType: text("entity_type"), // grow, plant, user, etc.
  entityId: integer("entity_id"),
  metadata: json("metadata"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const grows = pgTable("grows", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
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

// Enhanced harvest tracking for plant batches
export const harvestBatches = pgTable("harvest_batches", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  userId: integer("user_id").notNull(),
  growId: integer("grow_id").notNull(),
  batchNumber: text("batch_number").notNull(),
  strain: text("strain").notNull(),
  plantCount: integer("plant_count").notNull(),
  harvestDate: timestamp("harvest_date").notNull(),
  room: text("room").notNull(),
  section: text("section"),
  wetWeight: decimal("wet_weight", { precision: 8, scale: 2 }),
  dryWeight: decimal("dry_weight", { precision: 8, scale: 2 }),
  trimmedWeight: decimal("trimmed_weight", { precision: 8, scale: 2 }),
  usableWeight: decimal("usable_weight", { precision: 8, scale: 2 }),
  wasteWeight: decimal("waste_weight", { precision: 8, scale: 2 }),
  moistureContent: decimal("moisture_content", { precision: 4, scale: 1 }),
  quality: text("quality"), // Premium, Good, Fair, Poor
  thcContent: decimal("thc_content", { precision: 4, scale: 2 }),
  cbdContent: decimal("cbd_content", { precision: 4, scale: 2 }),
  terpeneProfile: json("terpene_profile"),
  notes: text("notes"),
  harvestTechnician: text("harvest_technician"),
  status: text("status").default("active"), // active, completed, archived
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Individual plant tracking within batches
export const harvestPlants = pgTable("harvest_plants", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  userId: integer("user_id").notNull(),
  batchId: integer("batch_id").notNull().references(() => harvestBatches.id),
  plantId: text("plant_id").notNull(), // METRC tag or internal ID
  plantPosition: text("plant_position"), // Location in grow room
  wetWeight: decimal("wet_weight", { precision: 6, scale: 2 }),
  dryWeight: decimal("dry_weight", { precision: 6, scale: 2 }),
  trimmedWeight: decimal("trimmed_weight", { precision: 6, scale: 2 }),
  wasteWeight: decimal("waste_weight", { precision: 6, scale: 2 }),
  heightCm: decimal("height_cm", { precision: 5, scale: 1 }),
  budDensity: text("bud_density"), // Light, Medium, Dense
  trichomeColor: text("trichome_color"), // Clear, Cloudy, Amber
  qualityGrade: text("quality_grade"), // A+, A, B+, B, C
  defects: text("defects").array(), // Array of defect types
  notes: text("notes"),
  harvestDate: timestamp("harvest_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Performance metrics for harvest analysis
export const harvestMetrics = pgTable("harvest_metrics", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  userId: integer("user_id").notNull(),
  batchId: integer("batch_id").notNull().references(() => harvestBatches.id),
  yieldPerSqft: decimal("yield_per_sqft", { precision: 6, scale: 2 }),
  yieldPerWatt: decimal("yield_per_watt", { precision: 6, scale: 3 }),
  costPerGram: decimal("cost_per_gram", { precision: 6, scale: 2 }),
  dryingTime: integer("drying_time"), // days
  dryingLoss: decimal("drying_loss", { precision: 4, scale: 1 }), // percentage
  trimLoss: decimal("trim_loss", { precision: 4, scale: 1 }), // percentage
  totalLoss: decimal("total_loss", { precision: 4, scale: 1 }), // percentage
  energyUsed: decimal("energy_used", { precision: 8, scale: 2 }), // kWh
  waterUsed: decimal("water_used", { precision: 8, scale: 2 }), // liters
  laborHours: decimal("labor_hours", { precision: 6, scale: 1 }),
  calculatedAt: timestamp("calculated_at").defaultNow(),
});

// Base Point Temperature (BPT) tracking
export const bptReadings = pgTable("bpt_readings", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  userId: integer("user_id").notNull(),
  batchId: integer("batch_id").notNull().references(() => harvestBatches.id),
  plantId: integer("plant_id").references(() => harvestPlants.id),
  readingDate: timestamp("reading_date").notNull(),
  airTemperature: decimal("air_temperature", { precision: 4, scale: 1 }),
  leafTemperature: decimal("leaf_temperature", { precision: 4, scale: 1 }),
  vaporPressureDeficit: decimal("vapor_pressure_deficit", { precision: 4, scale: 2 }),
  bptValue: decimal("bpt_value", { precision: 4, scale: 1 }), // Calculated BPT
  lightIntensity: integer("light_intensity"), // PPFD
  humidity: decimal("humidity", { precision: 4, scale: 1 }),
  co2Level: integer("co2_level"),
  stressLevel: text("stress_level"), // Low, Medium, High
  growthStage: text("growth_stage"), // Vegetative, Early Flower, Mid Flower, Late Flower
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Input tracking for cultivation inputs chart
export const cultivationInputs = pgTable("cultivation_inputs", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  userId: integer("user_id").notNull(),
  batchId: integer("batch_id").notNull().references(() => harvestBatches.id),
  inputDate: timestamp("input_date").notNull(),
  inputType: text("input_type").notNull(), // nutrients, water, electricity, labor, etc.
  inputName: text("input_name").notNull(),
  quantity: decimal("quantity", { precision: 8, scale: 2 }),
  unit: text("unit"), // liters, kg, hours, kWh, etc.
  cost: decimal("cost", { precision: 8, scale: 2 }),
  supplier: text("supplier"),
  applicationMethod: text("application_method"),
  concentration: decimal("concentration", { precision: 6, scale: 2 }),
  phLevel: decimal("ph_level", { precision: 3, scale: 1 }),
  ecLevel: decimal("ec_level", { precision: 4, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Legacy harvests table for backward compatibility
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

// Compliance Integration tables
export const complianceIntegrations = pgTable("compliance_integrations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  provider: text("provider").notNull(), // 'metrc', 'biotrack', 'canix'
  facilityLicense: text("facility_license").notNull(),
  apiKey: text("api_key"), // encrypted
  apiSecret: text("api_secret"), // encrypted
  baseUrl: text("base_url"),
  isActive: boolean("is_active").default(true),
  lastSyncAt: timestamp("last_sync_at"),
  syncStatus: text("sync_status").default('pending'), // 'pending', 'syncing', 'success', 'error'
  syncError: text("sync_error"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const trackAndTrace = pgTable("track_and_trace", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  integrationId: integer("integration_id").notNull().references(() => complianceIntegrations.id),
  growId: integer("grow_id").references(() => grows.id),
  harvestId: integer("harvest_id").references(() => harvests.id),
  externalId: text("external_id"), // ID from external system
  tagNumber: text("tag_number").notNull(),
  itemType: text("item_type").notNull(), // 'plant', 'batch', 'package', 'transfer'
  status: text("status").notNull(), // 'active', 'harvested', 'packaged', 'sold', 'destroyed'
  location: text("location"),
  strain: text("strain"),
  weight: decimal("weight", { precision: 10, scale: 4 }),
  weightUnit: text("weight_unit").default('grams'),
  lastLocationUpdate: timestamp("last_location_update"),
  complianceData: json("compliance_data"), // Raw data from external system
  syncStatus: text("sync_status").default('pending'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  entityType: text("entity_type").notNull(), // 'grow', 'harvest', 'compliance_event', 'track_trace'
  entityId: integer("entity_id").notNull(),
  action: text("action").notNull(), // 'create', 'update', 'delete', 'sync', 'export'
  oldValues: json("old_values"),
  newValues: json("new_values"),
  changes: json("changes"), // Specific fields that changed
  source: text("source").default('manual'), // 'manual', 'api', 'sync', 'automated'
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  complianceRelevant: boolean("compliance_relevant").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const discrepancyReports = pgTable("discrepancy_reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  integrationId: integer("integration_id").references(() => complianceIntegrations.id),
  reportType: text("report_type").notNull(), // 'inventory_mismatch', 'missing_tags', 'sync_failure', 'data_inconsistency'
  severity: text("severity").notNull(), // 'low', 'medium', 'high', 'critical'
  title: text("title").notNull(),
  description: text("description").notNull(),
  internalData: json("internal_data"),
  externalData: json("external_data"),
  suggestedActions: json("suggested_actions"),
  status: text("status").default('open'), // 'open', 'investigating', 'resolved', 'false_positive'
  assignedTo: integer("assigned_to").references(() => users.id),
  resolution: text("resolution"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const complianceSyncHistory = pgTable("compliance_sync_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  integrationId: integer("integration_id").notNull().references(() => complianceIntegrations.id),
  syncType: text("sync_type").notNull(), // 'full', 'incremental', 'plant_batch', 'transfers'
  direction: text("direction").notNull(), // 'push', 'pull', 'bidirectional'
  recordsProcessed: integer("records_processed").default(0),
  recordsSuccessful: integer("records_successful").default(0),
  recordsFailed: integer("records_failed").default(0),
  startedAt: timestamp("started_at").notNull(),
  completedAt: timestamp("completed_at"),
  status: text("status").notNull(), // 'running', 'completed', 'failed', 'cancelled'
  errorLog: json("error_log"),
  summary: json("summary"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Multi-tenant Relations
export const accountsRelations = relations(accounts, ({ many }) => ({
  users: many(users),
  grows: many(grows),
  invitations: many(invitations),
  activityLogs: many(activityLogs),
  complianceIntegrations: many(complianceIntegrations),
  trackAndTrace: many(trackAndTrace),
  auditLogs: many(auditLogs),
  discrepancyReports: many(discrepancyReports),
  complianceSyncHistory: many(complianceSyncHistory),
  cureRooms: many(cureRooms),
  cureBatches: many(cureBatches),
  cureEnvironmentProfiles: many(cureEnvironmentProfiles),
  cureEnvironmentReadings: many(cureEnvironmentReadings),
  cureQualityTests: many(cureQualityTests),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  account: one(accounts, {
    fields: [users.accountId],
    references: [accounts.id],
  }),
  grows: many(grows),
  alerts: many(systemAlerts),
  complianceEvents: many(complianceEvents),
  coaTests: many(coaTests),
  cultivationMetrics: many(cultivationMetrics),
  cultivationCosts: many(cultivationCosts),
  batchFinancials: many(batchFinancials),
  complianceIntegrations: many(complianceIntegrations),
  trackAndTrace: many(trackAndTrace),
  auditLogs: many(auditLogs),
  discrepancyReports: many(discrepancyReports),
  complianceSyncHistory: many(complianceSyncHistory),
  invitedUsers: many(invitations, { relationName: "invitedBy" }),
  activityLogs: many(activityLogs),
}));

export const invitationsRelations = relations(invitations, ({ one }) => ({
  account: one(accounts, {
    fields: [invitations.accountId],
    references: [accounts.id],
  }),
  invitedBy: one(users, {
    fields: [invitations.invitedBy],
    references: [users.id],
  }),
}));

export const growsRelations = relations(grows, ({ one, many }) => ({
  account: one(accounts, {
    fields: [grows.accountId],
    references: [accounts.id],
  }),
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

export const complianceIntegrationsRelations = relations(complianceIntegrations, ({ one, many }) => ({
  user: one(users, {
    fields: [complianceIntegrations.userId],
    references: [users.id],
  }),
  trackAndTrace: many(trackAndTrace),
  discrepancyReports: many(discrepancyReports),
  syncHistory: many(complianceSyncHistory),
}));

export const trackAndTraceRelations = relations(trackAndTrace, ({ one }) => ({
  user: one(users, {
    fields: [trackAndTrace.userId],
    references: [users.id],
  }),
  integration: one(complianceIntegrations, {
    fields: [trackAndTrace.integrationId],
    references: [complianceIntegrations.id],
  }),
  grow: one(grows, {
    fields: [trackAndTrace.growId],
    references: [grows.id],
  }),
  harvest: one(harvests, {
    fields: [trackAndTrace.harvestId],
    references: [harvests.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

export const discrepancyReportsRelations = relations(discrepancyReports, ({ one }) => ({
  user: one(users, {
    fields: [discrepancyReports.userId],
    references: [users.id],
  }),
  integration: one(complianceIntegrations, {
    fields: [discrepancyReports.integrationId],
    references: [complianceIntegrations.id],
  }),
  assignedUser: one(users, {
    fields: [discrepancyReports.assignedTo],
    references: [users.id],
  }),
}));

export const complianceSyncHistoryRelations = relations(complianceSyncHistory, ({ one }) => ({
  user: one(users, {
    fields: [complianceSyncHistory.userId],
    references: [users.id],
  }),
  integration: one(complianceIntegrations, {
    fields: [complianceSyncHistory.integrationId],
    references: [complianceIntegrations.id],
  }),
}));

// Insert schemas
// Multi-tenant Insert Schemas
export const insertAccountSchema = createInsertSchema(accounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInvitationSchema = createInsertSchema(invitations).omit({
  id: true,
  createdAt: true,
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
  createdAt: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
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

// Enhanced harvest schemas
export const insertHarvestBatchSchema = createInsertSchema(harvestBatches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertHarvestPlantSchema = createInsertSchema(harvestPlants).omit({
  id: true,
  createdAt: true,
});

export const insertHarvestMetricSchema = createInsertSchema(harvestMetrics).omit({
  id: true,
  calculatedAt: true,
});

export const insertBptReadingSchema = createInsertSchema(bptReadings).omit({
  id: true,
  createdAt: true,
});

export const insertCultivationInputSchema = createInsertSchema(cultivationInputs).omit({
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

export const insertComplianceIntegrationSchema = createInsertSchema(complianceIntegrations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTrackAndTraceSchema = createInsertSchema(trackAndTrace).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});

export const insertDiscrepancyReportSchema = createInsertSchema(discrepancyReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertComplianceSyncHistorySchema = createInsertSchema(complianceSyncHistory).omit({
  id: true,
  createdAt: true,
});

// OAuth and verification schemas
export const insertOauthAccountSchema = createInsertSchema(oauthAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVerificationTokenSchema = createInsertSchema(verificationTokens).omit({
  id: true,
  createdAt: true,
});

// Multi-tenant Types
export type Account = typeof accounts.$inferSelect;
export type InsertAccount = z.infer<typeof insertAccountSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Invitation = typeof invitations.$inferSelect;
export type InsertInvitation = z.infer<typeof insertInvitationSchema>;

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;

export type OauthAccount = typeof oauthAccounts.$inferSelect;
export type InsertOauthAccount = z.infer<typeof insertOauthAccountSchema>;

export type VerificationToken = typeof verificationTokens.$inferSelect;
export type InsertVerificationToken = z.infer<typeof insertVerificationTokenSchema>;

export type Grow = typeof grows.$inferSelect;
export type InsertGrow = z.infer<typeof insertGrowSchema>;

export type EnvironmentalReading = typeof environmentalReadings.$inferSelect;
export type InsertEnvironmentalReading = z.infer<typeof insertEnvironmentalReadingSchema>;

export type Harvest = typeof harvests.$inferSelect;
export type InsertHarvest = z.infer<typeof insertHarvestSchema>;

// Enhanced harvest types
export type HarvestBatch = typeof harvestBatches.$inferSelect;
export type InsertHarvestBatch = z.infer<typeof insertHarvestBatchSchema>;

export type HarvestPlant = typeof harvestPlants.$inferSelect;
export type InsertHarvestPlant = z.infer<typeof insertHarvestPlantSchema>;

export type HarvestMetric = typeof harvestMetrics.$inferSelect;
export type InsertHarvestMetric = z.infer<typeof insertHarvestMetricSchema>;

export type BptReading = typeof bptReadings.$inferSelect;
export type InsertBptReading = z.infer<typeof insertBptReadingSchema>;

export type CultivationInput = typeof cultivationInputs.$inferSelect;
export type InsertCultivationInput = z.infer<typeof insertCultivationInputSchema>;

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

export type ComplianceIntegration = typeof complianceIntegrations.$inferSelect;
export type InsertComplianceIntegration = z.infer<typeof insertComplianceIntegrationSchema>;

export type TrackAndTrace = typeof trackAndTrace.$inferSelect;
export type InsertTrackAndTrace = z.infer<typeof insertTrackAndTraceSchema>;

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

export type DiscrepancyReport = typeof discrepancyReports.$inferSelect;
export type InsertDiscrepancyReport = z.infer<typeof insertDiscrepancyReportSchema>;

export type ComplianceSyncHistory = typeof complianceSyncHistory.$inferSelect;
export type InsertComplianceSyncHistory = z.infer<typeof insertComplianceSyncHistorySchema>;

// Virtual Twin (Strain Replication) Tables
export const virtualTwins = pgTable("virtual_twins", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  sourceGrowId: integer("source_grow_id").notNull().references(() => grows.id),
  sourceHarvestId: integer("source_harvest_id").references(() => harvests.id),
  
  // Template metadata
  name: text("name").notNull(),
  description: text("description"),
  strain: text("strain").notNull(),
  tags: text("tags").array(),
  
  // Performance metrics from source batch
  sourceYieldPerSqft: decimal("source_yield_per_sqft", { precision: 8, scale: 2 }),
  sourceThcContent: decimal("source_thc_content", { precision: 5, scale: 2 }),
  sourceCbdContent: decimal("source_cbd_content", { precision: 5, scale: 2 }),
  sourceEnergyEfficiency: decimal("source_energy_efficiency", { precision: 8, scale: 2 }),
  sourceCostPerGram: decimal("source_cost_per_gram", { precision: 8, scale: 2 }),
  sourceCycleLength: integer("source_cycle_length"), // days
  
  // Environmental configuration template
  environmentalConfig: json("environmental_config"),
  lightingConfig: json("lighting_config"),
  nutritionConfig: json("nutrition_config"),
  
  // Template status and usage
  isActive: boolean("is_active").default(true),
  usageCount: integer("usage_count").default(0),
  avgReplicationYield: decimal("avg_replication_yield", { precision: 8, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const virtualTwinReplications = pgTable("virtual_twin_replications", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  virtualTwinId: integer("virtual_twin_id").notNull().references(() => virtualTwins.id),
  targetGrowId: integer("target_grow_id").notNull().references(() => grows.id),
  
  // Replication metadata
  name: text("name").notNull(),
  status: text("status").default("planned"), // planned, active, completed, paused
  
  // Configuration adjustments made during replication
  modifiedConfig: json("modified_config"),
  adjustmentNotes: text("adjustment_notes"),
  
  // Predicted vs actual outcomes
  predictedYield: decimal("predicted_yield", { precision: 8, scale: 2 }),
  predictedThc: decimal("predicted_thc", { precision: 5, scale: 2 }),
  predictedCostPerGram: decimal("predicted_cost_per_gram", { precision: 8, scale: 2 }),
  
  actualYield: decimal("actual_yield", { precision: 8, scale: 2 }),
  actualThc: decimal("actual_thc", { precision: 5, scale: 2 }),
  actualCostPerGram: decimal("actual_cost_per_gram", { precision: 8, scale: 2 }),
  
  // Performance comparison
  yieldVariance: decimal("yield_variance", { precision: 5, scale: 2 }), // percentage
  qualityScore: integer("quality_score"), // 1-10 scale
  
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const replicationSimulations = pgTable("replication_simulations", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  virtualTwinId: integer("virtual_twin_id").notNull().references(() => virtualTwins.id),
  
  // Simulation parameters
  simulationName: text("simulation_name").notNull(),
  targetRoomConfig: json("target_room_config"),
  proposedModifications: json("proposed_modifications"),
  
  // AI predictions
  predictedOutcomes: json("predicted_outcomes"),
  riskFactors: json("risk_factors"),
  confidenceScore: decimal("confidence_score", { precision: 3, scale: 2 }), // 0-1
  
  // Simulation results
  estimatedYield: decimal("estimated_yield", { precision: 8, scale: 2 }),
  estimatedQuality: integer("estimated_quality"), // 1-10 scale
  estimatedCosts: decimal("estimated_costs", { precision: 10, scale: 2 }),
  estimatedProfit: decimal("estimated_profit", { precision: 10, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const virtualTwinsRelations = relations(virtualTwins, ({ one, many }) => ({
  account: one(accounts, {
    fields: [virtualTwins.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [virtualTwins.userId],
    references: [users.id],
  }),
  sourceGrow: one(grows, {
    fields: [virtualTwins.sourceGrowId],
    references: [grows.id],
  }),
  sourceHarvest: one(harvests, {
    fields: [virtualTwins.sourceHarvestId],
    references: [harvests.id],
  }),
  replications: many(virtualTwinReplications),
  simulations: many(replicationSimulations),
}));

export const virtualTwinReplicationsRelations = relations(virtualTwinReplications, ({ one }) => ({
  account: one(accounts, {
    fields: [virtualTwinReplications.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [virtualTwinReplications.userId],
    references: [users.id],
  }),
  virtualTwin: one(virtualTwins, {
    fields: [virtualTwinReplications.virtualTwinId],
    references: [virtualTwins.id],
  }),
  targetGrow: one(grows, {
    fields: [virtualTwinReplications.targetGrowId],
    references: [grows.id],
  }),
}));

export const replicationSimulationsRelations = relations(replicationSimulations, ({ one }) => ({
  account: one(accounts, {
    fields: [replicationSimulations.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [replicationSimulations.userId],
    references: [users.id],
  }),
  virtualTwin: one(virtualTwins, {
    fields: [replicationSimulations.virtualTwinId],
    references: [virtualTwins.id],
  }),
}));

// Insert schemas
export const insertVirtualTwinSchema = createInsertSchema(virtualTwins).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVirtualTwinReplicationSchema = createInsertSchema(virtualTwinReplications).omit({
  id: true,
  createdAt: true,
});

export const insertReplicationSimulationSchema = createInsertSchema(replicationSimulations).omit({
  id: true,
  createdAt: true,
});

// Types
export type VirtualTwin = typeof virtualTwins.$inferSelect;
export type InsertVirtualTwin = z.infer<typeof insertVirtualTwinSchema>;

export type VirtualTwinReplication = typeof virtualTwinReplications.$inferSelect;
export type InsertVirtualTwinReplication = z.infer<typeof insertVirtualTwinReplicationSchema>;

export type ReplicationSimulation = typeof replicationSimulations.$inferSelect;
export type InsertReplicationSimulation = z.infer<typeof insertReplicationSimulationSchema>;

// AI Actionable Insights Tables
export const aiInsights = pgTable("ai_insights", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  growId: integer("grow_id").references(() => grows.id),
  
  // Insight metadata
  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: text("severity").notNull(), // 'low', 'medium', 'high', 'critical'
  category: text("category").notNull(), // 'environmental', 'nutrition', 'lighting', 'pest', 'harvest'
  priority: integer("priority").notNull(), // 1-10 priority score
  
  // Triggering data
  triggerType: text("trigger_type").notNull(), // 'threshold', 'trend', 'anomaly', 'prediction'
  triggerParameter: text("trigger_parameter").notNull(), // e.g., 'temperature', 'humidity', 'ph'
  triggerValue: decimal("trigger_value", { precision: 10, scale: 3 }),
  thresholdType: text("threshold_type"), // 'high', 'low', 'range'
  
  // AI-generated recommendations
  recommendations: json("recommendations").$type<string[]>().notNull(),
  actionSteps: json("action_steps").$type<{
    step: string;
    priority: number;
    timeframe: string;
    equipment?: string[];
  }[]>().notNull(),
  expectedOutcome: text("expected_outcome"),
  riskLevel: text("risk_level").notNull(), // 'minimal', 'moderate', 'high', 'severe'
  
  // User interaction
  status: text("status").default("active"), // 'active', 'acknowledged', 'resolved', 'dismissed'
  userFeedback: text("user_feedback"),
  userRating: integer("user_rating"), // 1-5 stars for insight quality
  
  // System tracking
  confidence: decimal("confidence", { precision: 3, scale: 2 }).notNull(), // 0-1 AI confidence score
  dataPoints: integer("data_points").notNull(), // number of data points analyzed
  isAutomated: boolean("is_automated").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const parameterThresholds = pgTable("parameter_thresholds", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  growId: integer("grow_id").references(() => grows.id), // null for global thresholds
  
  // Parameter configuration
  parameter: text("parameter").notNull(), // 'temperature', 'humidity', 'ph', 'co2', etc.
  unit: text("unit").notNull(),
  growStage: text("grow_stage"), // 'seedling', 'vegetative', 'flowering', 'all'
  strain: text("strain"), // strain-specific thresholds
  
  // Threshold values
  minValue: decimal("min_value", { precision: 10, scale: 3 }),
  maxValue: decimal("max_value", { precision: 10, scale: 3 }),
  optimalMin: decimal("optimal_min", { precision: 10, scale: 3 }),
  optimalMax: decimal("optimal_max", { precision: 10, scale: 3 }),
  
  // Alert configuration
  alertEnabled: boolean("alert_enabled").default(true),
  alertSeverity: text("alert_severity").default("medium"), // 'low', 'medium', 'high'
  triggerDuration: integer("trigger_duration").default(15), // minutes before triggering
  
  // System flags
  isDefault: boolean("is_default").default(false), // system defaults vs user custom
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insightAnalytics = pgTable("insight_analytics", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  insightId: integer("insight_id").notNull().references(() => aiInsights.id),
  
  // Analytics tracking
  viewCount: integer("view_count").default(0),
  actionTaken: boolean("action_taken").default(false),
  timeToAction: integer("time_to_action"), // minutes from insight to action
  outcomeSuccess: boolean("outcome_success"),
  impactScore: decimal("impact_score", { precision: 3, scale: 2 }), // 0-1 measured impact
  
  // Performance metrics
  accuracyRating: integer("accuracy_rating"), // 1-5 user rating of insight accuracy
  helpfulnessRating: integer("helpfulness_rating"), // 1-5 user rating of helpfulness
  falsePositive: boolean("false_positive").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const aiInsightsRelations = relations(aiInsights, ({ one, many }) => ({
  account: one(accounts, {
    fields: [aiInsights.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [aiInsights.userId],
    references: [users.id],
  }),
  grow: one(grows, {
    fields: [aiInsights.growId],
    references: [grows.id],
  }),
  analytics: many(insightAnalytics),
}));

export const parameterThresholdsRelations = relations(parameterThresholds, ({ one }) => ({
  account: one(accounts, {
    fields: [parameterThresholds.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [parameterThresholds.userId],
    references: [users.id],
  }),
  grow: one(grows, {
    fields: [parameterThresholds.growId],
    references: [grows.id],
  }),
}));

export const insightAnalyticsRelations = relations(insightAnalytics, ({ one }) => ({
  account: one(accounts, {
    fields: [insightAnalytics.accountId],
    references: [accounts.id],
  }),
  insight: one(aiInsights, {
    fields: [insightAnalytics.insightId],
    references: [aiInsights.id],
  }),
}));

// Insert schemas
export const insertAiInsightSchema = createInsertSchema(aiInsights).omit({
  id: true,
  createdAt: true,
});

export const insertParameterThresholdSchema = createInsertSchema(parameterThresholds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInsightAnalyticsSchema = createInsertSchema(insightAnalytics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type AiInsight = typeof aiInsights.$inferSelect;
export type InsertAiInsight = z.infer<typeof insertAiInsightSchema>;

export type ParameterThreshold = typeof parameterThresholds.$inferSelect;
export type InsertParameterThreshold = z.infer<typeof insertParameterThresholdSchema>;

export type InsightAnalytics = typeof insightAnalytics.$inferSelect;
export type InsertInsightAnalytics = z.infer<typeof insertInsightAnalyticsSchema>;

// AI Assistant Conversation Storage
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  title: varchar("title", { length: 255 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const conversationMessages = pgTable("conversation_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // Store additional context like grow IDs, strain names, etc.
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Photosynthesis Monitoring Tables
export const parReadings = pgTable("par_readings", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  growId: integer("grow_id").notNull().references(() => grows.id),
  roomId: text("room_id").notNull(),
  zone: text("zone").notNull(), // 'canopy-top', 'canopy-middle', 'canopy-bottom'
  parValue: decimal("par_value", { precision: 8, scale: 2 }).notNull(), // μmol/m²/s
  lightIntensity: decimal("light_intensity", { precision: 5, scale: 2 }), // percentage
  distance: decimal("distance", { precision: 5, scale: 1 }), // cm from light source
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dliCalculations = pgTable("dli_calculations", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  growId: integer("grow_id").notNull().references(() => grows.id),
  roomId: text("room_id").notNull(),
  date: timestamp("date").notNull(),
  dliValue: decimal("dli_value", { precision: 6, scale: 2 }).notNull(), // mol/m²/day
  photoperiod: decimal("photoperiod", { precision: 4, scale: 2 }).notNull(), // hours
  avgPar: decimal("avg_par", { precision: 8, scale: 2 }).notNull(), // average PAR for the day
  strainOptimalDli: decimal("strain_optimal_dli", { precision: 6, scale: 2 }), // strain-specific optimal DLI
  efficiency: decimal("efficiency", { precision: 5, scale: 2 }), // percentage of optimal
  createdAt: timestamp("created_at").defaultNow(),
});

export const photosynthesisMetrics = pgTable("photosynthesis_metrics", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accounts.id),
  userId: integer("user_id").notNull().references(() => users.id),
  growId: integer("grow_id").notNull().references(() => grows.id),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  pesScore: decimal("pes_score", { precision: 5, scale: 2 }).notNull(), // Photosynthesis Efficiency Score (0-100)
  parConsistency: decimal("par_consistency", { precision: 5, scale: 2 }).notNull(), // 0-100
  vpdAlignment: decimal("vpd_alignment", { precision: 5, scale: 2 }).notNull(), // 0-100
  co2Availability: decimal("co2_availability", { precision: 5, scale: 2 }).notNull(), // 0-100
  leafTemperature: decimal("leaf_temperature", { precision: 5, scale: 2 }).notNull(), // celsius
  leafTempOptimal: boolean("leaf_temp_optimal").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations for conversation tables
export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  account: one(accounts, {
    fields: [conversations.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [conversations.userId],
    references: [users.id],
  }),
  messages: many(conversationMessages),
}));

export const conversationMessagesRelations = relations(conversationMessages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [conversationMessages.conversationId],
    references: [conversations.id],
  }),
}));

// Relations for photosynthesis tables
export const parReadingsRelations = relations(parReadings, ({ one }) => ({
  account: one(accounts, {
    fields: [parReadings.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [parReadings.userId],
    references: [users.id],
  }),
  grow: one(grows, {
    fields: [parReadings.growId],
    references: [grows.id],
  }),
}));

export const dliCalculationsRelations = relations(dliCalculations, ({ one }) => ({
  account: one(accounts, {
    fields: [dliCalculations.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [dliCalculations.userId],
    references: [users.id],
  }),
  grow: one(grows, {
    fields: [dliCalculations.growId],
    references: [grows.id],
  }),
}));

export const photosynthesisMetricsRelations = relations(photosynthesisMetrics, ({ one }) => ({
  account: one(accounts, {
    fields: [photosynthesisMetrics.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [photosynthesisMetrics.userId],
    references: [users.id],
  }),
  grow: one(grows, {
    fields: [photosynthesisMetrics.growId],
    references: [grows.id],
  }),
}));

// Insert schemas
export const insertParReadingSchema = createInsertSchema(parReadings).omit({
  id: true,
  createdAt: true,
});

export const insertDliCalculationSchema = createInsertSchema(dliCalculations).omit({
  id: true,
  createdAt: true,
});

export const insertPhotosynthesisMetricSchema = createInsertSchema(photosynthesisMetrics).omit({
  id: true,
  createdAt: true,
});

// Types
export type ParReading = typeof parReadings.$inferSelect;
export type InsertParReading = z.infer<typeof insertParReadingSchema>;

export type DliCalculation = typeof dliCalculations.$inferSelect;
export type InsertDliCalculation = z.infer<typeof insertDliCalculationSchema>;

export type PhotosynthesisMetric = typeof photosynthesisMetrics.$inferSelect;
export type InsertPhotosynthesisMetric = z.infer<typeof insertPhotosynthesisMetricSchema>;

// Cure Room Management
export const cureRooms = pgTable("cure_rooms", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountId: integer("account_id").references(() => accounts.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }),
  capacity: integer("capacity"), // kg capacity
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cureBatches = pgTable("cure_batches", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountId: integer("account_id").references(() => accounts.id).notNull(),
  cureRoomId: integer("cure_room_id").references(() => cureRooms.id).notNull(),
  harvestId: integer("harvest_id").references(() => harvests.id),
  strain: varchar("strain", { length: 255 }).notNull(),
  batchName: varchar("batch_name", { length: 255 }).notNull(),
  initialWeight: decimal("initial_weight", { precision: 8, scale: 2 }).notNull(), // kg
  currentWeight: decimal("current_weight", { precision: 8, scale: 2 }), // kg
  targetMoisture: decimal("target_moisture", { precision: 4, scale: 1 }).default('12.0'), // %
  cureStage: varchar("cure_stage", { length: 50 }).default('drying'), // drying, sweating, sealed_cure, complete
  startDate: timestamp("start_date").defaultNow().notNull(),
  expectedEndDate: timestamp("expected_end_date"),
  actualEndDate: timestamp("actual_end_date"),
  qualityScore: decimal("quality_score", { precision: 4, scale: 1 }), // 0-100
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cureEnvironmentProfiles = pgTable("cure_environment_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountId: integer("account_id").references(() => accounts.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  strain: varchar("strain", { length: 255 }),
  cureStage: varchar("cure_stage", { length: 50 }).notNull(), // drying, sweating, sealed_cure
  targetTemperature: decimal("target_temperature", { precision: 4, scale: 1 }).notNull(), // °C
  targetHumidity: decimal("target_humidity", { precision: 4, scale: 1 }).notNull(), // %
  airExchangeRate: decimal("air_exchange_rate", { precision: 4, scale: 1 }), // per hour
  duration: integer("duration"), // days
  description: text("description"),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cureEnvironmentReadings = pgTable("cure_environment_readings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountId: integer("account_id").references(() => accounts.id).notNull(),
  cureBatchId: integer("cure_batch_id").references(() => cureBatches.id).notNull(),
  cureRoomId: integer("cure_room_id").references(() => cureRooms.id).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  temperature: decimal("temperature", { precision: 4, scale: 1 }).notNull(), // °C
  humidity: decimal("humidity", { precision: 4, scale: 1 }).notNull(), // %
  airExchange: decimal("air_exchange", { precision: 4, scale: 1 }), // per hour
  lightLevel: decimal("light_level", { precision: 6, scale: 2 }).default('0.0'), // lux (should be dark)
  estimatedMoisture: decimal("estimated_moisture", { precision: 4, scale: 1 }), // %
  weightReading: decimal("weight_reading", { precision: 8, scale: 2 }), // kg
  createdAt: timestamp("created_at").defaultNow(),
});

export const cureQualityTests = pgTable("cure_quality_tests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountId: integer("account_id").references(() => accounts.id).notNull(),
  cureBatchId: integer("cure_batch_id").references(() => cureBatches.id).notNull(),
  testDate: timestamp("test_date").defaultNow().notNull(),
  moistureContent: decimal("moisture_content", { precision: 4, scale: 1 }), // %
  thcContent: decimal("thc_content", { precision: 5, scale: 2 }), // %
  cbdContent: decimal("cbd_content", { precision: 5, scale: 2 }), // %
  terpeneProfile: jsonb("terpene_profile"), // JSON object with terpene percentages
  terpeneRetention: decimal("terpene_retention", { precision: 4, scale: 1 }), // % compared to fresh
  aromaScore: integer("aroma_score"), // 1-10
  smoothnessScore: integer("smoothness_score"), // 1-10
  overallQuality: integer("overall_quality"), // 1-100
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Cure Room Relations
export const cureRoomsRelations = relations(cureRooms, ({ one, many }) => ({
  user: one(users, {
    fields: [cureRooms.userId],
    references: [users.id],
  }),
  account: one(accounts, {
    fields: [cureRooms.accountId],
    references: [accounts.id],
  }),
  batches: many(cureBatches),
  environmentReadings: many(cureEnvironmentReadings),
}));

export const cureBatchesRelations = relations(cureBatches, ({ one, many }) => ({
  user: one(users, {
    fields: [cureBatches.userId],
    references: [users.id],
  }),
  account: one(accounts, {
    fields: [cureBatches.accountId],
    references: [accounts.id],
  }),
  cureRoom: one(cureRooms, {
    fields: [cureBatches.cureRoomId],
    references: [cureRooms.id],
  }),
  harvest: one(harvests, {
    fields: [cureBatches.harvestId],
    references: [harvests.id],
  }),
  environmentReadings: many(cureEnvironmentReadings),
  qualityTests: many(cureQualityTests),
}));

export const cureEnvironmentProfilesRelations = relations(cureEnvironmentProfiles, ({ one }) => ({
  user: one(users, {
    fields: [cureEnvironmentProfiles.userId],
    references: [users.id],
  }),
  account: one(accounts, {
    fields: [cureEnvironmentProfiles.accountId],
    references: [accounts.id],
  }),
}));

export const cureEnvironmentReadingsRelations = relations(cureEnvironmentReadings, ({ one }) => ({
  user: one(users, {
    fields: [cureEnvironmentReadings.userId],
    references: [users.id],
  }),
  account: one(accounts, {
    fields: [cureEnvironmentReadings.accountId],
    references: [accounts.id],
  }),
  cureBatch: one(cureBatches, {
    fields: [cureEnvironmentReadings.cureBatchId],
    references: [cureBatches.id],
  }),
  cureRoom: one(cureRooms, {
    fields: [cureEnvironmentReadings.cureRoomId],
    references: [cureRooms.id],
  }),
}));

export const cureQualityTestsRelations = relations(cureQualityTests, ({ one }) => ({
  user: one(users, {
    fields: [cureQualityTests.userId],
    references: [users.id],
  }),
  account: one(accounts, {
    fields: [cureQualityTests.accountId],
    references: [accounts.id],
  }),
  cureBatch: one(cureBatches, {
    fields: [cureQualityTests.cureBatchId],
    references: [cureBatches.id],
  }),
}));

// Cure Room Insert Schemas
export const insertCureRoomSchema = createInsertSchema(cureRooms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCureBatchSchema = createInsertSchema(cureBatches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCureEnvironmentProfileSchema = createInsertSchema(cureEnvironmentProfiles).omit({
  id: true,
  createdAt: true,
});

export const insertCureEnvironmentReadingSchema = createInsertSchema(cureEnvironmentReadings).omit({
  id: true,
  createdAt: true,
});

export const insertCureQualityTestSchema = createInsertSchema(cureQualityTests).omit({
  id: true,
  createdAt: true,
});

// Cure Room Types
export type CureRoom = typeof cureRooms.$inferSelect;
export type InsertCureRoom = z.infer<typeof insertCureRoomSchema>;

export type CureBatch = typeof cureBatches.$inferSelect;
export type InsertCureBatch = z.infer<typeof insertCureBatchSchema>;

export type CureEnvironmentProfile = typeof cureEnvironmentProfiles.$inferSelect;
export type InsertCureEnvironmentProfile = z.infer<typeof insertCureEnvironmentProfileSchema>;

export type CureEnvironmentReading = typeof cureEnvironmentReadings.$inferSelect;
export type InsertCureEnvironmentReading = z.infer<typeof insertCureEnvironmentReadingSchema>;

export type CureQualityTest = typeof cureQualityTests.$inferSelect;
export type InsertCureQualityTest = z.infer<typeof insertCureQualityTestSchema>;

// Conversation schemas
export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConversationMessageSchema = createInsertSchema(conversationMessages).omit({
  id: true,
  timestamp: true,
});

// Conversation types
export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;

export type ConversationMessage = typeof conversationMessages.$inferSelect;
export type InsertConversationMessage = z.infer<typeof insertConversationMessageSchema>;

// IoT Device Integration Tables
export const iotDevices = pgTable("iot_devices", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  accountId: integer("account_id").references(() => accounts.id),
  growId: integer("grow_id").references(() => grows.id),
  deviceName: varchar("device_name", { length: 255 }).notNull(),
  brand: varchar("brand", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }),
  serialNumber: varchar("serial_number", { length: 100 }),
  deviceType: varchar("device_type", { length: 50 }).notNull(),
  location: varchar("location", { length: 100 }),
  connectionType: varchar("connection_type", { length: 50 }).notNull(),
  ipAddress: varchar("ip_address", { length: 45 }),
  macAddress: varchar("mac_address", { length: 17 }),
  apiEndpoint: varchar("api_endpoint", { length: 500 }),
  authToken: varchar("auth_token", { length: 500 }),
  connectionStatus: varchar("connection_status", { length: 20 }).default("offline"),
  lastSeen: timestamp("last_seen"),
  firmwareVersion: varchar("firmware_version", { length: 50 }),
  configurationJson: jsonb("configuration_json"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const iotSensorReadings = pgTable("iot_sensor_readings", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").references(() => iotDevices.id),
  userId: integer("user_id").references(() => users.id),
  accountId: integer("account_id").references(() => accounts.id),
  growId: integer("grow_id").references(() => grows.id),
  timestamp: timestamp("timestamp").defaultNow(),
  sensorType: varchar("sensor_type", { length: 50 }).notNull(),
  value: decimal("value", { precision: 10, scale: 3 }).notNull(),
  unit: varchar("unit", { length: 20 }).notNull(),
  location: varchar("location", { length: 100 }),
  calibrationOffset: decimal("calibration_offset", { precision: 6, scale: 3 }).default("0"),
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }).default("1.0"),
  alertTriggered: boolean("alert_triggered").default(false),
  rawData: jsonb("raw_data"),
});

export const iotDeviceAlerts = pgTable("iot_device_alerts", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").references(() => iotDevices.id),
  userId: integer("user_id").references(() => users.id),
  accountId: integer("account_id").references(() => accounts.id),
  alertType: varchar("alert_type", { length: 50 }).notNull(),
  severity: varchar("severity", { length: 20 }).notNull(),
  message: text("message").notNull(),
  isResolved: boolean("is_resolved").default(false),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const iotIntegrationConfigs = pgTable("iot_integration_configs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  accountId: integer("account_id").references(() => accounts.id),
  brand: varchar("brand", { length: 100 }).notNull(),
  apiKey: varchar("api_key", { length: 500 }),
  apiSecret: varchar("api_secret", { length: 500 }),
  baseUrl: varchar("base_url", { length: 500 }),
  webhookUrl: varchar("webhook_url", { length: 500 }),
  pollingInterval: integer("polling_interval").default(60),
  isEnabled: boolean("is_enabled").default(true),
  lastSync: timestamp("last_sync"),
  syncErrors: integer("sync_errors").default(0),
  configurationJson: jsonb("configuration_json"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// IoT Insert Schemas
export const insertIotDeviceSchema = createInsertSchema(iotDevices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertIotSensorReadingSchema = createInsertSchema(iotSensorReadings).omit({
  id: true,
});

export const insertIotDeviceAlertSchema = createInsertSchema(iotDeviceAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertIotIntegrationConfigSchema = createInsertSchema(iotIntegrationConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// IoT Types
export type IotDevice = typeof iotDevices.$inferSelect;
export type InsertIotDevice = z.infer<typeof insertIotDeviceSchema>;

export type IotSensorReading = typeof iotSensorReadings.$inferSelect;
export type InsertIotSensorReading = z.infer<typeof insertIotSensorReadingSchema>;

export type IotDeviceAlert = typeof iotDeviceAlerts.$inferSelect;
export type InsertIotDeviceAlert = z.infer<typeof insertIotDeviceAlertSchema>;

export type IotIntegrationConfig = typeof iotIntegrationConfigs.$inferSelect;
export type InsertIotIntegrationConfig = z.infer<typeof insertIotIntegrationConfigSchema>;
