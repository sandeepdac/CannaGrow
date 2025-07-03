import { 
  users, grows, environmentalReadings, harvests, lightingSchedules, plantObservations, systemAlerts,
  complianceEvents, coaTests, cultivationMetrics, cultivationCosts, batchFinancials,
  complianceIntegrations, trackAndTrace, auditLogs, discrepancyReports, complianceSyncHistory,
  conversations, conversationMessages, parReadings, dliCalculations, photosynthesisMetrics,
  type User, type InsertUser, type Grow, type InsertGrow, 
  type EnvironmentalReading, type InsertEnvironmentalReading,
  type Harvest, type InsertHarvest, type LightingSchedule, type InsertLightingSchedule,
  type PlantObservation, type InsertPlantObservation,
  type SystemAlert, type InsertSystemAlert, type ComplianceEvent, type InsertComplianceEvent,
  type CoaTest, type InsertCoaTest, type CultivationMetric, type InsertCultivationMetric,
  type CultivationCost, type InsertCultivationCost, type BatchFinancial, type InsertBatchFinancial,
  type ComplianceIntegration, type InsertComplianceIntegration, type TrackAndTrace, type InsertTrackAndTrace,
  type AuditLog, type InsertAuditLog, type DiscrepancyReport, type InsertDiscrepancyReport,
  type ComplianceSyncHistory, type InsertComplianceSyncHistory,
  type Conversation, type InsertConversation, type ConversationMessage, type InsertConversationMessage,
  type ParReading, type InsertParReading, type DliCalculation, type InsertDliCalculation,
  type PhotosynthesisMetric, type InsertPhotosynthesisMetric
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Grows
  getGrows(userId: number): Promise<Grow[]>;
  getActiveGrows(userId: number): Promise<Grow[]>;
  getGrow(id: number): Promise<Grow | undefined>;
  createGrow(grow: InsertGrow): Promise<Grow>;
  updateGrow(id: number, grow: Partial<InsertGrow>): Promise<Grow>;

  // Environmental Readings
  getEnvironmentalReadings(growId: number, limit?: number): Promise<EnvironmentalReading[]>;
  getLatestEnvironmentalReading(growId: number): Promise<EnvironmentalReading | undefined>;
  createEnvironmentalReading(reading: InsertEnvironmentalReading): Promise<EnvironmentalReading>;

  // Harvests
  getHarvests(userId: number, limit?: number): Promise<Harvest[]>;
  getHarvestsByGrow(growId: number): Promise<Harvest[]>;
  createHarvest(harvest: InsertHarvest): Promise<Harvest>;

  // Lighting Schedules
  getLightingSchedules(growId: number): Promise<LightingSchedule[]>;
  getAllLightingSchedules(accountId: number): Promise<LightingSchedule[]>;
  getActiveLightingSchedule(growId: number): Promise<LightingSchedule | undefined>;
  createLightingSchedule(schedule: InsertLightingSchedule): Promise<LightingSchedule>;
  updateLightingSchedule(id: number, schedule: Partial<InsertLightingSchedule>): Promise<LightingSchedule>;

  // Plant Observations
  getPlantObservations(growId: number, limit?: number): Promise<PlantObservation[]>;
  createPlantObservation(observation: InsertPlantObservation): Promise<PlantObservation>;

  // System Alerts
  getSystemAlerts(userId: number, limit?: number): Promise<SystemAlert[]>;
  getUnreadAlerts(userId: number): Promise<SystemAlert[]>;
  createSystemAlert(alert: InsertSystemAlert): Promise<SystemAlert>;
  markAlertAsRead(id: number): Promise<SystemAlert>;
  markAllAlertsAsRead(userId: number): Promise<void>;

  // Compliance Events
  getComplianceEvents(userId: number, limit?: number): Promise<ComplianceEvent[]>;
  createComplianceEvent(event: InsertComplianceEvent): Promise<ComplianceEvent>;
  updateComplianceEvent(id: number, event: Partial<InsertComplianceEvent>): Promise<ComplianceEvent>;

  // COA Tests
  getCoaTests(userId: number, limit?: number): Promise<CoaTest[]>;
  getCoaTestsByHarvest(harvestId: number): Promise<CoaTest[]>;
  createCoaTest(test: InsertCoaTest): Promise<CoaTest>;
  updateCoaTest(id: number, test: Partial<InsertCoaTest>): Promise<CoaTest>;

  // Cultivation Metrics
  getCultivationMetrics(userId: number, metricType?: string, limit?: number): Promise<CultivationMetric[]>;
  getCultivationMetricsByGrow(growId: number, metricType?: string): Promise<CultivationMetric[]>;
  createCultivationMetric(metric: InsertCultivationMetric): Promise<CultivationMetric>;

  // Cultivation Costs
  getCultivationCosts(userId: number, category?: string, limit?: number): Promise<CultivationCost[]>;
  getCultivationCostsByGrow(growId: number, category?: string): Promise<CultivationCost[]>;
  createCultivationCost(cost: InsertCultivationCost): Promise<CultivationCost>;

  // Batch Financials
  getBatchFinancials(userId: number, limit?: number): Promise<BatchFinancial[]>;
  getBatchFinancialsByHarvest(harvestId: number): Promise<BatchFinancial | undefined>;
  createBatchFinancial(financial: InsertBatchFinancial): Promise<BatchFinancial>;
  updateBatchFinancial(id: number, financial: Partial<InsertBatchFinancial>): Promise<BatchFinancial>;

  // Compliance Integrations
  getComplianceIntegrations(userId: number): Promise<ComplianceIntegration[]>;
  getComplianceIntegration(id: number): Promise<ComplianceIntegration | undefined>;
  createComplianceIntegration(integration: InsertComplianceIntegration): Promise<ComplianceIntegration>;
  updateComplianceIntegration(id: number, integration: Partial<InsertComplianceIntegration>): Promise<ComplianceIntegration>;
  deleteComplianceIntegration(id: number): Promise<void>;

  // Track and Trace
  getTrackAndTrace(userId: number, limit?: number): Promise<TrackAndTrace[]>;
  getTrackAndTraceByIntegration(integrationId: number, limit?: number): Promise<TrackAndTrace[]>;
  getTrackAndTraceByTag(tagNumber: string): Promise<TrackAndTrace | undefined>;
  createTrackAndTrace(record: InsertTrackAndTrace): Promise<TrackAndTrace>;
  updateTrackAndTrace(id: number, record: Partial<InsertTrackAndTrace>): Promise<TrackAndTrace>;

  // Audit Logs
  getAuditLogs(userId: number, entityType?: string, limit?: number): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;

  // Discrepancy Reports
  getDiscrepancyReports(userId: number, status?: string, limit?: number): Promise<DiscrepancyReport[]>;
  createDiscrepancyReport(report: InsertDiscrepancyReport): Promise<DiscrepancyReport>;
  updateDiscrepancyReport(id: number, report: Partial<InsertDiscrepancyReport>): Promise<DiscrepancyReport>;

  // Compliance Sync History
  getComplianceSyncHistory(userId: number, integrationId?: number, limit?: number): Promise<ComplianceSyncHistory[]>;
  createComplianceSyncHistory(history: InsertComplianceSyncHistory): Promise<ComplianceSyncHistory>;
  updateComplianceSyncHistory(id: number, history: Partial<InsertComplianceSyncHistory>): Promise<ComplianceSyncHistory>;

  // Photosynthesis Monitoring
  getParReadings(userId: number, roomId?: string, growId?: number, limit?: number): Promise<ParReading[]>;
  createParReading(userId: number, reading: InsertParReading): Promise<ParReading>;
  getDliCalculations(userId: number, roomId?: string, growId?: number, days?: number): Promise<DliCalculation[]>;
  createDliCalculation(userId: number, calculation: InsertDliCalculation): Promise<DliCalculation>;
  getPhotosynthesisMetrics(userId: number, growId?: number, hours?: number): Promise<PhotosynthesisMetric[]>;
  createPhotosynthesisMetric(userId: number, metric: InsertPhotosynthesisMetric): Promise<PhotosynthesisMetric>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Grows
  async getGrows(userId: number): Promise<Grow[]> {
    return await db
      .select()
      .from(grows)
      .where(eq(grows.userId, userId))
      .orderBy(desc(grows.createdAt));
  }

  async getActiveGrows(userId: number): Promise<Grow[]> {
    return await db
      .select()
      .from(grows)
      .where(and(eq(grows.userId, userId), eq(grows.isActive, true)))
      .orderBy(desc(grows.createdAt));
  }

  async getGrow(id: number): Promise<Grow | undefined> {
    const [grow] = await db.select().from(grows).where(eq(grows.id, id));
    return grow || undefined;
  }

  async createGrow(grow: InsertGrow): Promise<Grow> {
    const [newGrow] = await db
      .insert(grows)
      .values(grow)
      .returning();
    return newGrow;
  }

  async updateGrow(id: number, grow: Partial<InsertGrow>): Promise<Grow> {
    const [updatedGrow] = await db
      .update(grows)
      .set(grow)
      .where(eq(grows.id, id))
      .returning();
    return updatedGrow;
  }

  // Environmental Readings
  async getEnvironmentalReadings(growId: number, limit: number = 50): Promise<EnvironmentalReading[]> {
    return await db
      .select()
      .from(environmentalReadings)
      .where(eq(environmentalReadings.growId, growId))
      .orderBy(desc(environmentalReadings.timestamp))
      .limit(limit);
  }

  async getLatestEnvironmentalReading(growId: number): Promise<EnvironmentalReading | undefined> {
    const [reading] = await db
      .select()
      .from(environmentalReadings)
      .where(eq(environmentalReadings.growId, growId))
      .orderBy(desc(environmentalReadings.timestamp))
      .limit(1);
    return reading || undefined;
  }

  async createEnvironmentalReading(reading: InsertEnvironmentalReading): Promise<EnvironmentalReading> {
    const [newReading] = await db
      .insert(environmentalReadings)
      .values(reading)
      .returning();
    return newReading;
  }

  // Harvests
  async getHarvests(userId: number, limit: number = 10): Promise<Harvest[]> {
    const results = await db
      .select({
        id: harvests.id,
        growId: harvests.growId,
        strain: harvests.strain,
        harvestDate: harvests.harvestDate,
        wetWeight: harvests.wetWeight,
        dryWeight: harvests.dryWeight,
        quality: harvests.quality,
        thcContent: harvests.thcContent,
        cbdContent: harvests.cbdContent,
        wastage: harvests.wastage,
        notes: harvests.notes,
        createdAt: harvests.createdAt,
      })
      .from(harvests)
      .leftJoin(grows, eq(harvests.growId, grows.id))
      .where(eq(grows.userId, userId))
      .orderBy(desc(harvests.harvestDate))
      .limit(limit);
    
    return results;
  }

  async getHarvestsByGrow(growId: number): Promise<Harvest[]> {
    return await db
      .select()
      .from(harvests)
      .where(eq(harvests.growId, growId))
      .orderBy(desc(harvests.harvestDate));
  }

  async createHarvest(harvest: InsertHarvest): Promise<Harvest> {
    const [newHarvest] = await db
      .insert(harvests)
      .values(harvest)
      .returning();
    return newHarvest;
  }

  // Lighting Schedules
  async getLightingSchedules(growId: number): Promise<LightingSchedule[]> {
    return await db
      .select()
      .from(lightingSchedules)
      .where(eq(lightingSchedules.growId, growId))
      .orderBy(desc(lightingSchedules.createdAt));
  }

  async getAllLightingSchedules(accountId: number): Promise<LightingSchedule[]> {
    return await db
      .select({
        id: lightingSchedules.id,
        name: lightingSchedules.name,
        schedule: lightingSchedules.schedule,
        isActive: lightingSchedules.isActive,
        growId: lightingSchedules.growId,
        createdAt: lightingSchedules.createdAt,
        growName: grows.name,
        room: grows.room,
        stage: grows.stage
      })
      .from(lightingSchedules)
      .innerJoin(grows, eq(lightingSchedules.growId, grows.id))
      .where(eq(grows.accountId, accountId))
      .orderBy(desc(lightingSchedules.createdAt));
  }

  async getActiveLightingSchedule(growId: number): Promise<LightingSchedule | undefined> {
    const [schedule] = await db
      .select()
      .from(lightingSchedules)
      .where(and(eq(lightingSchedules.growId, growId), eq(lightingSchedules.isActive, true)))
      .limit(1);
    return schedule || undefined;
  }

  async createLightingSchedule(schedule: InsertLightingSchedule): Promise<LightingSchedule> {
    const [newSchedule] = await db
      .insert(lightingSchedules)
      .values(schedule)
      .returning();
    return newSchedule;
  }

  async updateLightingSchedule(id: number, schedule: Partial<InsertLightingSchedule>): Promise<LightingSchedule> {
    const [updatedSchedule] = await db
      .update(lightingSchedules)
      .set(schedule)
      .where(eq(lightingSchedules.id, id))
      .returning();
    return updatedSchedule;
  }

  // Plant Observations
  async getPlantObservations(growId: number, limit: number = 20): Promise<PlantObservation[]> {
    return await db
      .select()
      .from(plantObservations)
      .where(eq(plantObservations.growId, growId))
      .orderBy(desc(plantObservations.observationDate))
      .limit(limit);
  }

  async createPlantObservation(observation: InsertPlantObservation): Promise<PlantObservation> {
    const [newObservation] = await db
      .insert(plantObservations)
      .values(observation)
      .returning();
    return newObservation;
  }

  // System Alerts
  async getSystemAlerts(userId: number, limit: number = 20): Promise<SystemAlert[]> {
    return await db
      .select()
      .from(systemAlerts)
      .where(eq(systemAlerts.userId, userId))
      .orderBy(desc(systemAlerts.createdAt))
      .limit(limit);
  }

  async getUnreadAlerts(userId: number): Promise<SystemAlert[]> {
    return await db
      .select()
      .from(systemAlerts)
      .where(and(eq(systemAlerts.userId, userId), eq(systemAlerts.isRead, false)))
      .orderBy(desc(systemAlerts.createdAt));
  }

  async createSystemAlert(alert: InsertSystemAlert): Promise<SystemAlert> {
    const [newAlert] = await db
      .insert(systemAlerts)
      .values(alert)
      .returning();
    return newAlert;
  }

  async markAlertAsRead(id: number): Promise<SystemAlert> {
    const [updatedAlert] = await db
      .update(systemAlerts)
      .set({ isRead: true })
      .where(eq(systemAlerts.id, id))
      .returning();
    return updatedAlert;
  }

  async markAllAlertsAsRead(userId: number): Promise<void> {
    await db
      .update(systemAlerts)
      .set({ isRead: true })
      .where(and(eq(systemAlerts.userId, userId), eq(systemAlerts.isRead, false)));
  }

  // Compliance Events
  async getComplianceEvents(userId: number, limit: number = 50): Promise<ComplianceEvent[]> {
    return await db
      .select()
      .from(complianceEvents)
      .where(eq(complianceEvents.userId, userId))
      .orderBy(desc(complianceEvents.createdAt))
      .limit(limit);
  }

  async createComplianceEvent(event: InsertComplianceEvent): Promise<ComplianceEvent> {
    const [newEvent] = await db
      .insert(complianceEvents)
      .values(event)
      .returning();
    return newEvent;
  }

  async updateComplianceEvent(id: number, event: Partial<InsertComplianceEvent>): Promise<ComplianceEvent> {
    const [updatedEvent] = await db
      .update(complianceEvents)
      .set(event)
      .where(eq(complianceEvents.id, id))
      .returning();
    return updatedEvent;
  }

  // COA Tests
  async getCoaTests(userId: number, limit: number = 50): Promise<CoaTest[]> {
    return await db
      .select()
      .from(coaTests)
      .where(eq(coaTests.userId, userId))
      .orderBy(desc(coaTests.createdAt))
      .limit(limit);
  }

  async getCoaTestsByHarvest(harvestId: number): Promise<CoaTest[]> {
    return await db
      .select()
      .from(coaTests)
      .where(eq(coaTests.harvestId, harvestId))
      .orderBy(desc(coaTests.createdAt));
  }

  async createCoaTest(test: InsertCoaTest): Promise<CoaTest> {
    const [newTest] = await db
      .insert(coaTests)
      .values(test)
      .returning();
    return newTest;
  }

  async updateCoaTest(id: number, test: Partial<InsertCoaTest>): Promise<CoaTest> {
    const [updatedTest] = await db
      .update(coaTests)
      .set(test)
      .where(eq(coaTests.id, id))
      .returning();
    return updatedTest;
  }

  // Cultivation Metrics
  async getCultivationMetrics(userId: number, metricType?: string, limit: number = 100): Promise<CultivationMetric[]> {
    if (metricType) {
      return await db
        .select()
        .from(cultivationMetrics)
        .where(and(eq(cultivationMetrics.userId, userId), eq(cultivationMetrics.metricType, metricType)))
        .orderBy(desc(cultivationMetrics.recordedAt))
        .limit(limit);
    }
    
    return await db
      .select()
      .from(cultivationMetrics)
      .where(eq(cultivationMetrics.userId, userId))
      .orderBy(desc(cultivationMetrics.recordedAt))
      .limit(limit);
  }

  async getCultivationMetricsByGrow(growId: number, metricType?: string): Promise<CultivationMetric[]> {
    if (metricType) {
      return await db
        .select()
        .from(cultivationMetrics)
        .where(and(eq(cultivationMetrics.growId, growId), eq(cultivationMetrics.metricType, metricType)))
        .orderBy(desc(cultivationMetrics.recordedAt));
    }
    
    return await db
      .select()
      .from(cultivationMetrics)
      .where(eq(cultivationMetrics.growId, growId))
      .orderBy(desc(cultivationMetrics.recordedAt));
  }

  async createCultivationMetric(metric: InsertCultivationMetric): Promise<CultivationMetric> {
    const [newMetric] = await db
      .insert(cultivationMetrics)
      .values(metric)
      .returning();
    return newMetric;
  }

  // Cultivation Costs
  async getCultivationCosts(userId: number, category?: string, limit: number = 100): Promise<CultivationCost[]> {
    if (category) {
      return await db
        .select()
        .from(cultivationCosts)
        .where(and(eq(cultivationCosts.userId, userId), eq(cultivationCosts.costCategory, category)))
        .orderBy(desc(cultivationCosts.createdAt))
        .limit(limit);
    }
    
    return await db
      .select()
      .from(cultivationCosts)
      .where(eq(cultivationCosts.userId, userId))
      .orderBy(desc(cultivationCosts.createdAt))
      .limit(limit);
  }

  async getCultivationCostsByGrow(growId: number, category?: string): Promise<CultivationCost[]> {
    if (category) {
      return await db
        .select()
        .from(cultivationCosts)
        .where(and(eq(cultivationCosts.growId, growId), eq(cultivationCosts.costCategory, category)))
        .orderBy(desc(cultivationCosts.createdAt));
    }
    
    return await db
      .select()
      .from(cultivationCosts)
      .where(eq(cultivationCosts.growId, growId))
      .orderBy(desc(cultivationCosts.createdAt));
  }

  async createCultivationCost(cost: InsertCultivationCost): Promise<CultivationCost> {
    const [newCost] = await db
      .insert(cultivationCosts)
      .values(cost)
      .returning();
    return newCost;
  }

  // Batch Financials
  async getBatchFinancials(userId: number, limit: number = 50): Promise<BatchFinancial[]> {
    return await db
      .select()
      .from(batchFinancials)
      .where(eq(batchFinancials.userId, userId))
      .orderBy(desc(batchFinancials.createdAt))
      .limit(limit);
  }

  async getBatchFinancialsByHarvest(harvestId: number): Promise<BatchFinancial | undefined> {
    const [financial] = await db
      .select()
      .from(batchFinancials)
      .where(eq(batchFinancials.harvestId, harvestId));
    return financial || undefined;
  }

  async createBatchFinancial(financial: InsertBatchFinancial): Promise<BatchFinancial> {
    const [newFinancial] = await db
      .insert(batchFinancials)
      .values(financial)
      .returning();
    return newFinancial;
  }

  async updateBatchFinancial(id: number, financial: Partial<InsertBatchFinancial>): Promise<BatchFinancial> {
    const [updatedFinancial] = await db
      .update(batchFinancials)
      .set(financial)
      .where(eq(batchFinancials.id, id))
      .returning();
    return updatedFinancial;
  }

  // Compliance Integrations
  async getComplianceIntegrations(userId: number): Promise<ComplianceIntegration[]> {
    return await db
      .select()
      .from(complianceIntegrations)
      .where(eq(complianceIntegrations.userId, userId))
      .orderBy(desc(complianceIntegrations.createdAt));
  }

  async getComplianceIntegration(id: number): Promise<ComplianceIntegration | undefined> {
    const [integration] = await db
      .select()
      .from(complianceIntegrations)
      .where(eq(complianceIntegrations.id, id));
    return integration || undefined;
  }

  async createComplianceIntegration(integration: InsertComplianceIntegration): Promise<ComplianceIntegration> {
    const [newIntegration] = await db
      .insert(complianceIntegrations)
      .values(integration)
      .returning();
    return newIntegration;
  }

  async updateComplianceIntegration(id: number, integration: Partial<InsertComplianceIntegration>): Promise<ComplianceIntegration> {
    const [updatedIntegration] = await db
      .update(complianceIntegrations)
      .set({ ...integration, updatedAt: new Date() })
      .where(eq(complianceIntegrations.id, id))
      .returning();
    return updatedIntegration;
  }

  async deleteComplianceIntegration(id: number): Promise<void> {
    await db
      .delete(complianceIntegrations)
      .where(eq(complianceIntegrations.id, id));
  }

  // Track and Trace
  async getTrackAndTrace(userId: number, limit: number = 100): Promise<TrackAndTrace[]> {
    return await db
      .select()
      .from(trackAndTrace)
      .where(eq(trackAndTrace.userId, userId))
      .orderBy(desc(trackAndTrace.updatedAt))
      .limit(limit);
  }

  async getTrackAndTraceByIntegration(integrationId: number, limit: number = 100): Promise<TrackAndTrace[]> {
    return await db
      .select()
      .from(trackAndTrace)
      .where(eq(trackAndTrace.integrationId, integrationId))
      .orderBy(desc(trackAndTrace.updatedAt))
      .limit(limit);
  }

  async getTrackAndTraceByTag(tagNumber: string): Promise<TrackAndTrace | undefined> {
    const [record] = await db
      .select()
      .from(trackAndTrace)
      .where(eq(trackAndTrace.tagNumber, tagNumber));
    return record || undefined;
  }

  async createTrackAndTrace(record: InsertTrackAndTrace): Promise<TrackAndTrace> {
    const [newRecord] = await db
      .insert(trackAndTrace)
      .values(record)
      .returning();
    return newRecord;
  }

  async updateTrackAndTrace(id: number, record: Partial<InsertTrackAndTrace>): Promise<TrackAndTrace> {
    const [updatedRecord] = await db
      .update(trackAndTrace)
      .set({ ...record, updatedAt: new Date() })
      .where(eq(trackAndTrace.id, id))
      .returning();
    return updatedRecord;
  }

  // Audit Logs
  async getAuditLogs(userId: number, entityType?: string, limit: number = 100): Promise<AuditLog[]> {
    if (entityType) {
      return await db
        .select()
        .from(auditLogs)
        .where(and(eq(auditLogs.userId, userId), eq(auditLogs.entityType, entityType)))
        .orderBy(desc(auditLogs.createdAt))
        .limit(limit);
    }
    
    return await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.userId, userId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [newLog] = await db
      .insert(auditLogs)
      .values(log)
      .returning();
    return newLog;
  }

  // Discrepancy Reports
  async getDiscrepancyReports(userId: number, status?: string, limit: number = 50): Promise<DiscrepancyReport[]> {
    if (status) {
      return await db
        .select()
        .from(discrepancyReports)
        .where(and(eq(discrepancyReports.userId, userId), eq(discrepancyReports.status, status)))
        .orderBy(desc(discrepancyReports.createdAt))
        .limit(limit);
    }
    
    return await db
      .select()
      .from(discrepancyReports)
      .where(eq(discrepancyReports.userId, userId))
      .orderBy(desc(discrepancyReports.createdAt))
      .limit(limit);
  }

  async createDiscrepancyReport(report: InsertDiscrepancyReport): Promise<DiscrepancyReport> {
    const [newReport] = await db
      .insert(discrepancyReports)
      .values(report)
      .returning();
    return newReport;
  }

  async updateDiscrepancyReport(id: number, report: Partial<InsertDiscrepancyReport>): Promise<DiscrepancyReport> {
    const [updatedReport] = await db
      .update(discrepancyReports)
      .set({ ...report, updatedAt: new Date() })
      .where(eq(discrepancyReports.id, id))
      .returning();
    return updatedReport;
  }

  // Compliance Sync History
  async getComplianceSyncHistory(userId: number, integrationId?: number, limit: number = 50): Promise<ComplianceSyncHistory[]> {
    if (integrationId) {
      return await db
        .select()
        .from(complianceSyncHistory)
        .where(and(eq(complianceSyncHistory.userId, userId), eq(complianceSyncHistory.integrationId, integrationId)))
        .orderBy(desc(complianceSyncHistory.createdAt))
        .limit(limit);
    }
    
    return await db
      .select()
      .from(complianceSyncHistory)
      .where(eq(complianceSyncHistory.userId, userId))
      .orderBy(desc(complianceSyncHistory.createdAt))
      .limit(limit);
  }

  async createComplianceSyncHistory(history: InsertComplianceSyncHistory): Promise<ComplianceSyncHistory> {
    const [newHistory] = await db
      .insert(complianceSyncHistory)
      .values(history)
      .returning();
    return newHistory;
  }

  async updateComplianceSyncHistory(id: number, history: Partial<InsertComplianceSyncHistory>): Promise<ComplianceSyncHistory> {
    const [updatedHistory] = await db
      .update(complianceSyncHistory)
      .set(history)
      .where(eq(complianceSyncHistory.id, id))
      .returning();
    return updatedHistory;
  }

  // Photosynthesis Monitoring Methods

  async getParReadings(userId: number, roomId?: string, growId?: number, limit = 100): Promise<ParReading[]> {
    let query = db
      .select()
      .from(parReadings)
      .where(eq(parReadings.userId, userId));

    if (roomId) {
      query = query.where(eq(parReadings.roomId, roomId));
    }
    if (growId) {
      query = query.where(eq(parReadings.growId, growId));
    }

    return await query
      .orderBy(desc(parReadings.timestamp))
      .limit(limit);
  }

  async createParReading(userId: number, reading: InsertParReading): Promise<ParReading> {
    const [newReading] = await db
      .insert(parReadings)
      .values(reading)
      .returning();
    return newReading;
  }

  async getDliCalculations(userId: number, roomId?: string, growId?: number, days = 7): Promise<DliCalculation[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    let query = db
      .select()
      .from(dliCalculations)
      .where(and(
        eq(dliCalculations.userId, userId),
        gte(dliCalculations.date, cutoffDate)
      ));

    if (roomId) {
      query = query.where(eq(dliCalculations.roomId, roomId));
    }
    if (growId) {
      query = query.where(eq(dliCalculations.growId, growId));
    }

    return await query.orderBy(desc(dliCalculations.date));
  }

  async createDliCalculation(userId: number, calculation: InsertDliCalculation): Promise<DliCalculation> {
    const [newCalculation] = await db
      .insert(dliCalculations)
      .values(calculation)
      .returning();
    return newCalculation;
  }

  async getPhotosynthesisMetrics(userId: number, growId?: number, hours = 24): Promise<PhotosynthesisMetric[]> {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - hours);

    let query = db
      .select()
      .from(photosynthesisMetrics)
      .where(and(
        eq(photosynthesisMetrics.userId, userId),
        gte(photosynthesisMetrics.timestamp, cutoffTime)
      ));

    if (growId) {
      query = query.where(eq(photosynthesisMetrics.growId, growId));
    }

    return await query.orderBy(desc(photosynthesisMetrics.timestamp));
  }

  async createPhotosynthesisMetric(userId: number, metric: InsertPhotosynthesisMetric): Promise<PhotosynthesisMetric> {
    const [newMetric] = await db
      .insert(photosynthesisMetrics)
      .values(metric)
      .returning();
    return newMetric;
  }

  // AI Assistant Conversation Methods

  async createConversation(userId: number, accountId: number, title?: string): Promise<Conversation> {
    const [conversation] = await db
      .insert(conversations)
      .values({
        accountId,
        userId,
        title: title || `Conversation ${new Date().toLocaleDateString()}`,
        isActive: true,
      })
      .returning();
    return conversation;
  }

  async getConversationsByUser(userId: number, limit = 10): Promise<Conversation[]> {
    return await db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.updatedAt))
      .limit(limit);
  }

  async getConversationWithMessages(conversationId: number): Promise<{
    conversation: Conversation;
    messages: ConversationMessage[];
  } | null> {
    const conversation = await db.query.conversations.findFirst({
      where: eq(conversations.id, conversationId),
      with: {
        messages: {
          orderBy: [conversationMessages.timestamp],
        },
      },
    });

    if (!conversation) return null;

    return {
      conversation,
      messages: conversation.messages,
    };
  }

  async addMessageToConversation(
    conversationId: number, 
    role: 'user' | 'assistant', 
    content: string, 
    metadata?: any
  ): Promise<ConversationMessage> {
    const [message] = await db
      .insert(conversationMessages)
      .values({
        conversationId,
        role,
        content,
        metadata,
      })
      .returning();

    // Update conversation timestamp
    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));

    return message;
  }

  async updateConversationTitle(conversationId: number, title: string): Promise<void> {
    await db
      .update(conversations)
      .set({ title, updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));
  }

  async deactivateConversation(conversationId: number): Promise<void> {
    await db
      .update(conversations)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));
  }
}

export const storage = new DatabaseStorage();
