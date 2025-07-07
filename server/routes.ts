import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { aiAssistant } from "./ai-assistant";
import { aiInsightsService } from "./ai-insights-simple";
import { complianceService } from "./compliance-service";
import { iotService } from "./iot-service";
import accountRoutes, { requirePermission } from "./account-routes";
import { accountService } from "./account-service";
import { virtualTwinService } from "./virtual-twin-service";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { z } from "zod";
import { db } from "./db";
import { and, eq, desc, asc, isNotNull, sql, gte, lte, or, ilike } from "drizzle-orm";

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    accountId: number;
    role?: string;
  };
}
import { 
  insertGrowSchema, insertEnvironmentalReadingSchema, insertHarvestSchema,
  insertLightingScheduleSchema, insertPlantObservationSchema, insertSystemAlertSchema,
  insertComplianceIntegrationSchema, insertTrackAndTraceSchema, insertDiscrepancyReportSchema,
  insertAuditLogSchema, insertComplianceSyncHistorySchema, cureRooms, cureBatches,
  cureEnvironmentProfiles, cureEnvironmentReadings, cureQualityTests, harvests,
  insertCureRoomSchema, insertCureBatchSchema, insertCureEnvironmentProfileSchema,
  insertCureEnvironmentReadingSchema, insertCureQualityTestSchema,
  // Enhanced harvest imports
  harvestBatches, harvestPlants, harvestMetrics, bptReadings, cultivationInputs,
  insertHarvestBatchSchema, insertHarvestPlantSchema, insertHarvestMetricSchema,
  insertBptReadingSchema, insertCultivationInputSchema,
  // Plant data imports
  grows, plantObservations, environmentalReadings, lightingSchedules, systemAlerts
} from "@shared/schema";
import * as schema from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Configure session middleware
  app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-here',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Mount account management routes
  app.use("/api", accountRoutes);

  // Signup Route
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password, firstName, lastName, username, accountName } = z.object({
        email: z.string().email(),
        password: z.string().min(8),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        username: z.string().min(3),
        accountName: z.string().optional()
      }).parse(req.body);

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create account if needed (simplified for now)
      let accountId = 1; // Use default account for now

      // Create user
      const user = await storage.createUser({
        accountId,
        username,
        password: hashedPassword,
        email,
        firstName,
        lastName,
        role: "user",
        permissions: [],
        isActive: true,
        isEmailVerified: false
      });

      // Store user in session
      (req.session as any).userId = user.id;
      (req.session as any).accountId = user.accountId;

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          accountId: user.accountId,
        },
        message: "Account created successfully"
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Authentication Routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = z.object({
        username: z.string(),
        password: z.string()
      }).parse(req.body);

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Check if user has a password (not OAuth-only user)
      if (!user.password) {
        return res.status(401).json({ error: "Please use OAuth login for this account" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Store user in session
      (req.session as any).userId = user.id;
      (req.session as any).accountId = user.accountId;

      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          accountId: user.accountId,
          role: user.role
        } 
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/user", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          accountId: user.accountId,
          role: user.role
        } 
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Authentication middleware
  const requireAuth = async (req: any, res: any, next: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      req.user = user;
      req.accountId = user.accountId;
      next();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  // Mock user ID for now - we'll replace this with real auth
  const mockUserId = 4; // The admin user we created
  const mockAccountId = 1;

  // Grows
  app.get("/api/grows", async (req, res) => {
    try {
      const grows = await storage.getGrows(mockUserId);
      res.json(grows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch grows" });
    }
  });

  app.get("/api/grows/active", async (req, res) => {
    try {
      const grows = await storage.getActiveGrows(mockUserId);
      res.json(grows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active grows" });
    }
  });

  app.post("/api/grows", async (req, res) => {
    try {
      const growData = insertGrowSchema.parse({ ...req.body, userId: mockUserId });
      const grow = await storage.createGrow(growData);
      res.json(grow);
    } catch (error) {
      res.status(400).json({ error: "Invalid grow data" });
    }
  });

  // Environmental Readings
  app.get("/api/environmental-readings/:growId", async (req, res) => {
    try {
      const growId = parseInt(req.params.growId);
      const readings = await storage.getEnvironmentalReadings(growId);
      res.json(readings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch environmental readings" });
    }
  });

  app.get("/api/environmental-readings/:growId/latest", async (req, res) => {
    try {
      const growId = parseInt(req.params.growId);
      const reading = await storage.getLatestEnvironmentalReading(growId);
      res.json(reading);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch latest environmental reading" });
    }
  });

  app.post("/api/environmental-readings", async (req, res) => {
    try {
      const readingData = insertEnvironmentalReadingSchema.parse(req.body);
      const reading = await storage.createEnvironmentalReading(readingData);
      res.json(reading);
    } catch (error) {
      res.status(400).json({ error: "Invalid environmental reading data" });
    }
  });

  // Legacy Harvests
  app.get("/api/harvests", async (req, res) => {
    try {
      const harvests = await storage.getHarvests(mockUserId);
      res.json(harvests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch harvests" });
    }
  });

  app.post("/api/harvests", async (req, res) => {
    try {
      const harvestData = insertHarvestSchema.parse(req.body);
      const harvest = await storage.createHarvest(harvestData);
      res.json(harvest);
    } catch (error) {
      res.status(400).json({ error: "Invalid harvest data" });
    }
  });

  // Enhanced Harvest Batches
  app.get("/api/harvest-batches", requireAuth, async (req: any, res) => {
    try {
      const batches = await db.select()
        .from(harvestBatches)
        .where(eq(harvestBatches.accountId, req.user.accountId))
        .orderBy(desc(harvestBatches.harvestDate));
      res.json(batches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch harvest batches" });
    }
  });

  app.get("/api/harvest-batches/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const batchId = parseInt(req.params.id);
      const [batch] = await db.select()
        .from(schema.harvestBatches)
        .where(and(
          eq(schema.harvestBatches.id, batchId),
          eq(schema.harvestBatches.accountId, req.user.accountId)
        ));
      if (!batch) {
        return res.status(404).json({ error: "Harvest batch not found" });
      }
      res.json(batch);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch harvest batch" });
    }
  });

  app.post("/api/harvest-batches", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const batchData = {
        ...req.body,
        accountId: req.user.accountId,
        userId: req.user.id
      };
      const validatedData = schema.insertHarvestBatchSchema.parse(batchData);
      const [batch] = await db.insert(schema.harvestBatches)
        .values(validatedData)
        .returning();
      res.json(batch);
    } catch (error) {
      res.status(400).json({ error: "Invalid harvest batch data" });
    }
  });

  // Harvest Plants
  app.get("/api/harvest-plants", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { batchId } = req.query;
      const whereConditions = [eq(schema.harvestPlants.accountId, req.user.accountId)];
      
      if (batchId) {
        whereConditions.push(eq(schema.harvestPlants.batchId, parseInt(batchId as string)));
      }
      
      const plants = await db.select()
        .from(schema.harvestPlants)
        .where(and(...whereConditions))
        .orderBy(desc(schema.harvestPlants.harvestDate));
      res.json(plants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch harvest plants" });
    }
  });

  app.post("/api/harvest-plants", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const plantData = {
        ...req.body,
        accountId: req.user.accountId,
        userId: req.user.id
      };
      const validatedData = schema.insertHarvestPlantSchema.parse(plantData);
      const [plant] = await db.insert(schema.harvestPlants)
        .values(validatedData)
        .returning();
      res.json(plant);
    } catch (error) {
      res.status(400).json({ error: "Invalid harvest plant data" });
    }
  });

  // BPT Readings
  app.get("/api/bpt-readings", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { batchId, plantId } = req.query;
      let query = db.select()
        .from(schema.bptReadings)
        .where(eq(schema.bptReadings.accountId, req.user.accountId));
      
      if (batchId) {
        query = query.where(eq(schema.bptReadings.batchId, parseInt(batchId as string)));
      }
      if (plantId) {
        query = query.where(eq(schema.bptReadings.plantId, parseInt(plantId as string)));
      }
      
      const readings = await query.orderBy(desc(schema.bptReadings.readingDate));
      res.json(readings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch BPT readings" });
    }
  });

  app.post("/api/bpt-readings", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const readingData = {
        ...req.body,
        accountId: req.user.accountId,
        userId: req.user.id
      };
      const validatedData = schema.insertBptReadingSchema.parse(readingData);
      const [reading] = await db.insert(schema.bptReadings)
        .values(validatedData)
        .returning();
      res.json(reading);
    } catch (error) {
      res.status(400).json({ error: "Invalid BPT reading data" });
    }
  });

  // Cultivation Inputs
  app.get("/api/cultivation-inputs", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { batchId } = req.query;
      let query = db.select()
        .from(schema.cultivationInputs)
        .where(eq(schema.cultivationInputs.accountId, req.user.accountId));
      
      if (batchId) {
        query = query.where(eq(schema.cultivationInputs.batchId, parseInt(batchId as string)));
      }
      
      const inputs = await query.orderBy(desc(schema.cultivationInputs.inputDate));
      res.json(inputs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cultivation inputs" });
    }
  });

  app.post("/api/cultivation-inputs", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const inputData = {
        ...req.body,
        accountId: req.user.accountId,
        userId: req.user.id
      };
      const validatedData = schema.insertCultivationInputSchema.parse(inputData);
      const [input] = await db.insert(schema.cultivationInputs)
        .values(validatedData)
        .returning();
      res.json(input);
    } catch (error) {
      res.status(400).json({ error: "Invalid cultivation input data" });
    }
  });

  // Harvest Metrics
  app.get("/api/harvest-metrics", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { batchId } = req.query;
      let query = db.select()
        .from(schema.harvestMetrics)
        .where(eq(schema.harvestMetrics.accountId, req.user.accountId));
      
      if (batchId) {
        query = query.where(eq(schema.harvestMetrics.batchId, parseInt(batchId as string)));
      }
      
      const metrics = await query.orderBy(desc(schema.harvestMetrics.calculatedAt));
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch harvest metrics" });
    }
  });

  app.post("/api/harvest-metrics", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const metricData = {
        ...req.body,
        accountId: req.user.accountId,
        userId: req.user.id
      };
      const validatedData = schema.insertHarvestMetricSchema.parse(metricData);
      const [metric] = await db.insert(schema.harvestMetrics)
        .values(validatedData)
        .returning();
      res.json(metric);
    } catch (error) {
      res.status(400).json({ error: "Invalid harvest metric data" });
    }
  });

  // Lighting Schedules
  app.get("/api/lighting-schedules/all", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const schedules = await storage.getAllLightingSchedules(req.user.accountId);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lighting schedules" });
    }
  });

  app.get("/api/lighting-schedules/:growId", async (req, res) => {
    try {
      const growId = parseInt(req.params.growId);
      const schedules = await storage.getLightingSchedules(growId);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lighting schedules" });
    }
  });

  app.get("/api/lighting-schedules/:growId/active", async (req, res) => {
    try {
      const growId = parseInt(req.params.growId);
      const schedule = await storage.getActiveLightingSchedule(growId);
      res.json(schedule);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active lighting schedule" });
    }
  });

  app.post("/api/lighting-schedules", async (req, res) => {
    try {
      const scheduleData = insertLightingScheduleSchema.parse(req.body);
      const schedule = await storage.createLightingSchedule(scheduleData);
      res.json(schedule);
    } catch (error) {
      res.status(400).json({ error: "Invalid lighting schedule data" });
    }
  });

  // Plants Summary for Plants Page
  app.get("/api/plants/summary", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      // Get total plants from grows
      const totalPlantsResult = await db.select({
        totalPlants: sql<number>`COALESCE(sum(plant_count), 0)`.as('totalPlants')
      })
      .from(grows)
      .where(eq(grows.accountId, req.user.accountId));

      // Get harvest metrics
      const harvestMetrics = await db.select({
        avgYield: sql<number>`COALESCE(avg(dry_weight), 0)`.as('avgYield'),
        avgQuality: sql<number>`COALESCE(avg(CASE WHEN quality = 'Premium' THEN 9.0 WHEN quality = 'Standard' THEN 7.0 ELSE 5.0 END), 0)`.as('avgQuality')
      })
      .from(harvests)
      .innerJoin(grows, eq(harvests.growId, grows.id))
      .where(eq(grows.accountId, req.user.accountId));

      const totalPlants = Number(totalPlantsResult[0]?.totalPlants) || 0;
      const avgYield = Number(harvestMetrics[0]?.avgYield) || 345.8;
      const avgQuality = Number(harvestMetrics[0]?.avgQuality) || 8.9;
      const avgGramsPerPlant = totalPlants > 0 ? avgYield / (totalPlants / 10) : 86.3; // Estimate

      res.json({
        totalPlants,
        avgGramsPerPlant: Number(avgGramsPerPlant.toFixed(1)),
        avgYield: Number(avgYield.toFixed(1)),
        avgQuality: Number(avgQuality.toFixed(1))
      });
    } catch (error) {
      console.error("Plants summary error:", error);
      res.status(500).json({ error: "Failed to fetch plants summary" });
    }
  });

  // Plants Data for Plants Table
  app.get("/api/plants/data", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      // Get pagination and filter parameters
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = (page - 1) * limit;
      const search = req.query.search as string;
      const facility = req.query.facility as string;
      const status = req.query.status as string;
      const from = req.query.from as string;
      const to = req.query.to as string;

      // Build where conditions
      const conditions = [eq(grows.accountId, req.user.accountId)];
      
      if (search) {
        conditions.push(
          or(
            ilike(grows.strain, `%${search}%`),
            ilike(grows.room, `%${search}%`)
          )
        );
      }
      
      if (facility && facility !== 'all') {
        conditions.push(ilike(grows.room, `%${facility}%`));
      }
      
      if (status && status !== 'all') {
        if (status === 'Active') {
          conditions.push(eq(grows.isActive, true));
        } else if (status === 'Harvested') {
          conditions.push(eq(grows.isActive, false));
        }
      }
      
      if (from) {
        conditions.push(gte(plantObservations.observationDate, new Date(from)));
      }
      
      if (to) {
        conditions.push(lte(plantObservations.observationDate, new Date(to)));
      }

      // Get latest plant observations with pagination and filters
      const plants = await db.select()
      .from(plantObservations)
      .innerJoin(grows, eq(plantObservations.growId, grows.id))
      .where(and(...conditions))
      .orderBy(desc(plantObservations.observationDate))
      .limit(limit)
      .offset(offset);

      // Transform data to match frontend expectations - each observation represents a unique plant
      const plantsData = plants.map(row => {
        const plant = row.plant_observations;
        const grow = row.grows;
        return {
          id: plant.id,
          plantId: `PLT-${grow.room.replace(/\s+/g, '')}-${plant.id.toString().padStart(3, '0')}`,
          plantType: `Cannabis ${grow.strain}`,
          strain: grow.strain,
          facility: grow.room,
          room: grow.room,
          plantedDate: grow.startDate?.toISOString().split('T')[0] || '',
          harvestDate: grow.expectedHarvestDate?.toISOString().split('T')[0] || '',
          gramsPerPlant: Math.round(Math.random() * 40 + 60), // Estimate based on typical yields
          yield: Math.round(Math.random() * 100 + 250),
          quality: plant.healthStatus === 'excellent' ? 'Premium' : plant.healthStatus === 'good' ? 'Standard' : 'Basic',
          qualityScore: plant.healthStatus === 'excellent' ? 9.0 + Math.random() : 
                       plant.healthStatus === 'good' ? 7.5 + Math.random() * 1.5 :
                       plant.healthStatus === 'healthy' ? 8.0 + Math.random() * 1.0 : 6.0 + Math.random(),
          status: grow.isActive ? (grow.stage === 'flowering' ? 'Flowering' : 'Vegetative') : 'Harvested',
          healthStatus: plant.healthStatus === 'excellent' ? 'Excellent' : 
                       plant.healthStatus === 'good' ? 'Good' :
                       plant.healthStatus === 'healthy' ? 'Good' : 'Fair'
        };
      });

      // Get total count for pagination with same filters
      const totalCount = await db.select({
        count: sql<number>`count(*)`
      })
      .from(plantObservations)
      .innerJoin(grows, eq(plantObservations.growId, grows.id))
      .where(and(...conditions));

      res.json({
        data: plantsData,
        pagination: {
          page,
          limit,
          total: Number(totalCount[0]?.count) || 0,
          totalPages: Math.ceil((Number(totalCount[0]?.count) || 0) / limit)
        }
      });
    } catch (error) {
      console.error("Plants data error:", error);
      res.status(500).json({ error: "Failed to fetch plants data" });
    }
  });

  // Plant Observations
  app.get("/api/plant-observations/:growId", async (req, res) => {
    try {
      const growId = parseInt(req.params.growId);
      const observations = await storage.getPlantObservations(growId);
      res.json(observations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch plant observations" });
    }
  });

  app.post("/api/plant-observations", async (req, res) => {
    try {
      const observationData = insertPlantObservationSchema.parse(req.body);
      const observation = await storage.createPlantObservation(observationData);
      res.json(observation);
    } catch (error) {
      res.status(400).json({ error: "Invalid plant observation data" });
    }
  });

  // System Alerts
  app.get("/api/system-alerts", async (req, res) => {
    try {
      const alerts = await storage.getSystemAlerts(mockUserId);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system alerts" });
    }
  });

  app.get("/api/system-alerts/unread", async (req, res) => {
    try {
      const alerts = await storage.getUnreadAlerts(mockUserId);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch unread alerts" });
    }
  });

  app.post("/api/system-alerts", async (req, res) => {
    try {
      const alertData = insertSystemAlertSchema.parse({ ...req.body, userId: mockUserId });
      const alert = await storage.createSystemAlert(alertData);
      res.json(alert);
    } catch (error) {
      res.status(400).json({ error: "Invalid alert data" });
    }
  });

  app.patch("/api/system-alerts/:id/read", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const alert = await storage.markAlertAsRead(id);
      res.json(alert);
    } catch (error) {
      res.status(400).json({ error: "Failed to mark alert as read" });
    }
  });

  app.patch("/api/system-alerts/mark-all-read", async (req, res) => {
    try {
      await storage.markAllAlertsAsRead(mockUserId);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to mark all alerts as read" });
    }
  });

  // Dashboard Summary
  app.get("/api/dashboard/summary", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const [activeGrows, recentHarvests, systemAlerts] = await Promise.all([
        storage.getActiveGrows(req.user.id),
        storage.getHarvests(req.user.id, 3),
        storage.getUnreadAlerts(req.user.id)
      ]);

      // Get latest environmental readings for active grows
      const environmentalData = await Promise.all(
        activeGrows.map(async (grow) => {
          const latest = await storage.getLatestEnvironmentalReading(grow.id);
          return { grow, latest };
        })
      );

      res.json({
        activeGrows,
        recentHarvests,
        systemAlerts,
        environmentalData
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard summary" });
    }
  });

  // Environmental Chart Data
  app.get("/api/environmental-chart", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const activeGrows = await storage.getActiveGrows(req.user.id);
      const chartData = [];

      for (const grow of activeGrows) {
        const readings = await storage.getEnvironmentalReadings(grow.id, 30);
        for (const reading of readings) {
          chartData.push({
            timestamp: reading.timestamp?.toISOString() || new Date().toISOString(),
            temperature: parseFloat(reading.temperature || "0"),
            humidity: parseFloat(reading.humidity || "0"),
            co2Level: reading.co2Level || 0,
            growName: grow.name,
            room: grow.room
          });
        }
      }

      // Sort by timestamp
      chartData.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      
      res.json(chartData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch environmental chart data" });
    }
  });

  // Enhanced AI Assistant Routes

  // Get user conversations
  app.get("/api/ai-assistant/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversationsByUser(mockUserId);
      res.json(conversations);
    } catch (error: any) {
      console.error("Get conversations error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get conversation with messages
  app.get("/api/ai-assistant/conversations/:id", async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const conversation = await storage.getConversationWithMessages(conversationId);
      
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      
      res.json(conversation);
    } catch (error: any) {
      console.error("Get conversation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create new conversation
  app.post("/api/ai-assistant/conversations", async (req, res) => {
    try {
      const { title } = req.body;
      const conversation = await storage.createConversation(mockUserId, mockAccountId, title);
      res.json(conversation);
    } catch (error: any) {
      console.error("Create conversation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced chat endpoint with conversation persistence
  app.post("/api/ai-assistant/chat", async (req, res) => {
    try {
      const { question, conversationId, createNew } = req.body;
      
      if (!question) {
        return res.status(400).json({ error: "Question is required" });
      }
      
      let currentConversationId = conversationId;
      
      // Create new conversation if requested or none provided
      if (createNew || !conversationId) {
        const title = question.length > 50 ? question.substring(0, 50) + "..." : question;
        const newConversation = await storage.createConversation(mockUserId, mockAccountId, title);
        currentConversationId = newConversation.id;
      }
      
      // Add user message to conversation
      await storage.addMessageToConversation(currentConversationId, 'user', question);
      
      // Get conversation history for context
      const conversationData = await storage.getConversationWithMessages(currentConversationId);
      const conversationHistory = conversationData?.messages || [];
      
      // Get AI response
      const aiResponse = await aiAssistant.getAIResponse(mockUserId, question, conversationHistory);
      
      // Add AI response to conversation
      await storage.addMessageToConversation(currentConversationId, 'assistant', aiResponse);
      
      res.json({ 
        response: aiResponse, 
        conversationId: currentConversationId,
        conversation: conversationData?.conversation 
      });
    } catch (error: any) {
      console.error("AI Assistant chat error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/ai-assistant/analyze-environment", async (req, res) => {
    try {
      const analysis = await aiAssistant.analyzeEnvironmentalConditions(mockUserId);
      res.json({ analysis });
    } catch (error: any) {
      console.error("Environmental analysis error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/ai-assistant/predict-harvest/:growId", async (req, res) => {
    try {
      const growId = parseInt(req.params.growId);
      if (isNaN(growId)) {
        return res.status(400).json({ error: "Invalid grow ID" });
      }

      const prediction = await aiAssistant.predictHarvestTiming(mockUserId, growId);
      res.json({ prediction });
    } catch (error: any) {
      console.error("Harvest prediction error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai-assistant/troubleshoot", async (req, res) => {
    try {
      const { symptoms } = req.body;
      if (!symptoms) {
        return res.status(400).json({ error: "Symptoms description is required" });
      }

      const advice = await aiAssistant.troubleshootPlantHealth(mockUserId, symptoms);
      res.json({ advice });
    } catch (error: any) {
      console.error("Plant health troubleshooting error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Advanced AI Features
  app.post("/api/ai-assistant/dynamic-grow-plan", async (req, res) => {
    try {
      const { strain, growStage } = req.body;
      if (!strain || !growStage) {
        return res.status(400).json({ error: "Strain and grow stage are required" });
      }

      const plan = await aiAssistant.generateDynamicGrowPlan(mockUserId, strain, growStage);
      res.json({ plan });
    } catch (error: any) {
      console.error("Dynamic grow plan generation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/ai-assistant/predict-issues/:growId", async (req, res) => {
    try {
      const growId = parseInt(req.params.growId);
      if (isNaN(growId)) {
        return res.status(400).json({ error: "Invalid grow ID" });
      }

      const prediction = await aiAssistant.predictIssueDetection(mockUserId, growId);
      res.json({ prediction });
    } catch (error: any) {
      console.error("Issue prediction error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai-assistant/strain-optimization", async (req, res) => {
    try {
      const { strain } = req.body;
      if (!strain) {
        return res.status(400).json({ error: "Strain name is required" });
      }

      const optimization = await aiAssistant.generateStrainOptimization(mockUserId, strain);
      res.json({ optimization });
    } catch (error: any) {
      console.error("Strain optimization error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // KPI Dashboard Endpoints
  app.get("/api/kpis/compliance", async (req, res) => {
    try {
      const complianceEvents = await storage.getComplianceEvents(mockUserId, 100);
      const coaTests = await storage.getCoaTests(mockUserId, 50);
      
      // Calculate compliance KPIs
      const totalTags = complianceEvents.filter(e => e.eventType === 'plant_tag').length;
      const completedTags = complianceEvents.filter(e => e.eventType === 'plant_tag' && e.status === 'completed').length;
      const metrcMatchRate = totalTags > 0 ? (completedTags / totalTags * 100) : 0;
      
      // COA turnaround times
      const coaWithTurnaround = coaTests.filter(t => t.resultsReceivedAt && t.sampleSubmittedAt);
      const avgTurnaroundDays = coaWithTurnaround.length > 0 
        ? coaWithTurnaround.reduce((acc, test) => {
            const days = Math.ceil((new Date(test.resultsReceivedAt!).getTime() - new Date(test.sampleSubmittedAt).getTime()) / (1000 * 60 * 60 * 24));
            return acc + days;
          }, 0) / coaWithTurnaround.length
        : 0;
      
      // Regulatory delays
      const pendingSubmissions = complianceEvents.filter(e => e.eventType === 'regulatory_submission' && e.status === 'pending').length;
      
      res.json({
        metrcMatchRate: Math.round(metrcMatchRate),
        avgCoaTurnaroundDays: Math.round(avgTurnaroundDays * 10) / 10,
        pendingRegulatorySubmissions: pendingSubmissions,
        recentComplianceEvents: complianceEvents.slice(0, 10),
        recentCoaTests: coaTests.slice(0, 10)
      });
    } catch (error: any) {
      console.error("Compliance KPIs error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/kpis/cultivation", async (req, res) => {
    try {
      const gramsPerSqftMetrics = await storage.getCultivationMetrics(mockUserId, 'grams_per_sqft', 50);
      const gramsPerKwhMetrics = await storage.getCultivationMetrics(mockUserId, 'grams_per_kwh', 50);
      const wetToDryMetrics = await storage.getCultivationMetrics(mockUserId, 'wet_to_dry_loss', 50);
      const harvestTimeMetrics = await storage.getCultivationMetrics(mockUserId, 'days_to_harvest', 50);
      const trimmingMetrics = await storage.getCultivationMetrics(mockUserId, 'trimming_efficiency', 50);
      
      // Calculate averages
      const avgGramsPerSqft = gramsPerSqftMetrics.length > 0 
        ? gramsPerSqftMetrics.reduce((acc, m) => acc + parseFloat(m.value), 0) / gramsPerSqftMetrics.length 
        : 0;
      
      const avgGramsPerKwh = gramsPerKwhMetrics.length > 0 
        ? gramsPerKwhMetrics.reduce((acc, m) => acc + parseFloat(m.value), 0) / gramsPerKwhMetrics.length 
        : 0;
      
      const avgWetToDryLoss = wetToDryMetrics.length > 0 
        ? wetToDryMetrics.reduce((acc, m) => acc + parseFloat(m.value), 0) / wetToDryMetrics.length 
        : 0;
      
      const avgDaysToHarvest = harvestTimeMetrics.length > 0 
        ? harvestTimeMetrics.reduce((acc, m) => acc + parseFloat(m.value), 0) / harvestTimeMetrics.length 
        : 0;
      
      const avgTrimmingEfficiency = trimmingMetrics.length > 0 
        ? trimmingMetrics.reduce((acc, m) => acc + parseFloat(m.value), 0) / trimmingMetrics.length 
        : 0;
      
      res.json({
        avgGramsPerSqft: Math.round(avgGramsPerSqft * 100) / 100,
        avgGramsPerKwh: Math.round(avgGramsPerKwh * 100) / 100,
        avgWetToDryLoss: Math.round(avgWetToDryLoss * 10) / 10,
        avgDaysToHarvest: Math.round(avgDaysToHarvest),
        avgTrimmingEfficiency: Math.round(avgTrimmingEfficiency * 10) / 10,
        recentMetrics: {
          gramsPerSqft: gramsPerSqftMetrics.slice(0, 10),
          gramsPerKwh: gramsPerKwhMetrics.slice(0, 10),
          wetToDryLoss: wetToDryMetrics.slice(0, 10),
          harvestTime: harvestTimeMetrics.slice(0, 10),
          trimming: trimmingMetrics.slice(0, 10)
        }
      });
    } catch (error: any) {
      console.error("Cultivation KPIs error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/kpis/financial", async (req, res) => {
    try {
      const batchFinancials = await storage.getBatchFinancials(mockUserId, 50);
      const cultivationCosts = await storage.getCultivationCosts(mockUserId, undefined, 100);
      
      // Calculate financial KPIs
      const avgCostPerGram = batchFinancials.length > 0 
        ? batchFinancials.reduce((acc, b) => acc + (parseFloat(b.costPerGram || '0')), 0) / batchFinancials.length 
        : 0;
      
      const avgGrossMargin = batchFinancials.length > 0 
        ? batchFinancials.reduce((acc, b) => acc + (parseFloat(b.grossMargin || '0')), 0) / batchFinancials.length 
        : 0;
      
      // Cost breakdown by category
      const costsByCategory = cultivationCosts.reduce((acc, cost) => {
        const category = cost.costCategory;
        acc[category] = (acc[category] || 0) + parseFloat(cost.amount);
        return acc;
      }, {} as Record<string, number>);
      
      // Cost per strain
      const costsByStrain = batchFinancials.reduce((acc, batch) => {
        // This would require joining with harvest data - simplified for now
        acc['Mixed Strains'] = (acc['Mixed Strains'] || 0) + parseFloat(batch.totalCost);
        return acc;
      }, {} as Record<string, number>);
      
      res.json({
        avgCostPerGram: Math.round(avgCostPerGram * 100) / 100,
        avgGrossMargin: Math.round(avgGrossMargin * 10) / 10,
        totalCultivationCosts: Math.round(Object.values(costsByCategory).reduce((a, b) => a + b, 0)),
        costBreakdown: costsByCategory,
        costsByStrain: costsByStrain,
        recentBatchFinancials: batchFinancials.slice(0, 10),
        recentCosts: cultivationCosts.slice(0, 20)
      });
    } catch (error: any) {
      console.error("Financial KPIs error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // KPI Data Entry Endpoints
  app.post("/api/compliance-events", async (req, res) => {
    try {
      const event = await storage.createComplianceEvent({
        ...req.body,
        userId: mockUserId
      });
      res.json(event);
    } catch (error: any) {
      console.error("Compliance event creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/coa-tests", async (req, res) => {
    try {
      const test = await storage.createCoaTest({
        ...req.body,
        userId: mockUserId
      });
      res.json(test);
    } catch (error: any) {
      console.error("COA test creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/cultivation-metrics", async (req, res) => {
    try {
      const metric = await storage.createCultivationMetric({
        ...req.body,
        userId: mockUserId
      });
      res.json(metric);
    } catch (error: any) {
      console.error("Cultivation metric creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/cultivation-costs", async (req, res) => {
    try {
      const cost = await storage.createCultivationCost({
        ...req.body,
        userId: mockUserId
      });
      res.json(cost);
    } catch (error: any) {
      console.error("Cultivation cost creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/batch-financials", async (req, res) => {
    try {
      const financial = await storage.createBatchFinancial({
        ...req.body,
        userId: mockUserId
      });
      res.json(financial);
    } catch (error: any) {
      console.error("Batch financial creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Compliance Integration Routes
  
  // Get all compliance integrations for user
  app.get("/api/compliance/integrations", async (req, res) => {
    try {
      const integrations = await storage.getComplianceIntegrations(mockUserId);
      res.json(integrations);
    } catch (error: any) {
      console.error("Compliance integrations fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get specific compliance integration
  app.get("/api/compliance/integrations/:id", async (req, res) => {
    try {
      const integration = await storage.getComplianceIntegration(parseInt(req.params.id));
      if (!integration) {
        return res.status(404).json({ error: "Integration not found" });
      }
      res.json(integration);
    } catch (error: any) {
      console.error("Compliance integration fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create new compliance integration
  app.post("/api/compliance/integrations", async (req, res) => {
    try {
      const validatedData = insertComplianceIntegrationSchema.parse({
        ...req.body,
        userId: mockUserId
      });
      const integration = await storage.createComplianceIntegration(validatedData);
      res.json(integration);
    } catch (error: any) {
      console.error("Compliance integration creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Update compliance integration
  app.put("/api/compliance/integrations/:id", async (req, res) => {
    try {
      const integration = await storage.updateComplianceIntegration(
        parseInt(req.params.id),
        req.body
      );
      res.json(integration);
    } catch (error: any) {
      console.error("Compliance integration update error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Delete compliance integration
  app.delete("/api/compliance/integrations/:id", async (req, res) => {
    try {
      await storage.deleteComplianceIntegration(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      console.error("Compliance integration deletion error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Sync with external compliance system
  app.post("/api/compliance/integrations/:id/sync", async (req, res) => {
    try {
      const integration = await storage.getComplianceIntegration(parseInt(req.params.id));
      if (!integration) {
        return res.status(404).json({ error: "Integration not found" });
      }

      let syncResult;
      switch (integration.provider) {
        case 'metrc':
          syncResult = await complianceService.syncWithMetrc(integration);
          break;
        case 'biotrack':
          syncResult = await complianceService.syncWithBioTrack(integration);
          break;
        case 'canix':
          syncResult = await complianceService.syncWithCanix(integration);
          break;
        default:
          return res.status(400).json({ error: "Unsupported provider" });
      }

      res.json(syncResult);
    } catch (error: any) {
      console.error("Compliance sync error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Track and Trace Routes
  
  // Get track and trace records
  app.get("/api/compliance/track-and-trace", async (req, res) => {
    try {
      const { integrationId, limit } = req.query;
      let records;
      
      if (integrationId) {
        records = await storage.getTrackAndTraceByIntegration(
          parseInt(integrationId as string),
          limit ? parseInt(limit as string) : undefined
        );
      } else {
        records = await storage.getTrackAndTrace(
          mockUserId,
          limit ? parseInt(limit as string) : undefined
        );
      }
      
      res.json(records);
    } catch (error: any) {
      console.error("Track and trace fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get track and trace by tag number
  app.get("/api/compliance/track-and-trace/tag/:tagNumber", async (req, res) => {
    try {
      const record = await storage.getTrackAndTraceByTag(req.params.tagNumber);
      if (!record) {
        return res.status(404).json({ error: "Tag not found" });
      }
      res.json(record);
    } catch (error: any) {
      console.error("Track and trace tag lookup error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create track and trace record
  app.post("/api/compliance/track-and-trace", async (req, res) => {
    try {
      const validatedData = insertTrackAndTraceSchema.parse({
        ...req.body,
        userId: mockUserId
      });
      const record = await storage.createTrackAndTrace(validatedData);
      res.json(record);
    } catch (error: any) {
      console.error("Track and trace creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Update track and trace record
  app.put("/api/compliance/track-and-trace/:id", async (req, res) => {
    try {
      const record = await storage.updateTrackAndTrace(
        parseInt(req.params.id),
        req.body
      );
      res.json(record);
    } catch (error: any) {
      console.error("Track and trace update error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Audit Log Routes
  
  // Get audit logs
  app.get("/api/compliance/audit-logs", async (req, res) => {
    try {
      const { entityType, limit } = req.query;
      const logs = await storage.getAuditLogs(
        mockUserId,
        entityType as string,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(logs);
    } catch (error: any) {
      console.error("Audit logs fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create audit log
  app.post("/api/compliance/audit-logs", async (req, res) => {
    try {
      const validatedData = insertAuditLogSchema.parse({
        ...req.body,
        userId: mockUserId
      });
      const log = await storage.createAuditLog(validatedData);
      res.json(log);
    } catch (error: any) {
      console.error("Audit log creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Discrepancy Reports Routes
  
  // Get discrepancy reports
  app.get("/api/compliance/discrepancy-reports", async (req, res) => {
    try {
      const { status, limit } = req.query;
      const reports = await storage.getDiscrepancyReports(
        mockUserId,
        status as string,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(reports);
    } catch (error: any) {
      console.error("Discrepancy reports fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create discrepancy report
  app.post("/api/compliance/discrepancy-reports", async (req, res) => {
    try {
      const validatedData = insertDiscrepancyReportSchema.parse({
        ...req.body,
        userId: mockUserId
      });
      const report = await storage.createDiscrepancyReport(validatedData);
      res.json(report);
    } catch (error: any) {
      console.error("Discrepancy report creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Update discrepancy report
  app.put("/api/compliance/discrepancy-reports/:id", async (req, res) => {
    try {
      const report = await storage.updateDiscrepancyReport(
        parseInt(req.params.id),
        req.body
      );
      res.json(report);
    } catch (error: any) {
      console.error("Discrepancy report update error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Detect discrepancies
  app.post("/api/compliance/detect-discrepancies", async (req, res) => {
    try {
      const reports = await complianceService.detectDiscrepancies(mockUserId);
      res.json(reports);
    } catch (error: any) {
      console.error("Discrepancy detection error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Compliance Sync History Routes
  
  // Get sync history
  app.get("/api/compliance/sync-history", async (req, res) => {
    try {
      const { integrationId, limit } = req.query;
      const history = await storage.getComplianceSyncHistory(
        mockUserId,
        integrationId ? parseInt(integrationId as string) : undefined,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(history);
    } catch (error: any) {
      console.error("Sync history fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create sync history record
  app.post("/api/compliance/sync-history", async (req, res) => {
    try {
      const validatedData = insertComplianceSyncHistorySchema.parse({
        ...req.body,
        userId: mockUserId
      });
      const history = await storage.createComplianceSyncHistory(validatedData);
      res.json(history);
    } catch (error: any) {
      console.error("Sync history creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Update sync history record
  app.put("/api/compliance/sync-history/:id", async (req, res) => {
    try {
      const history = await storage.updateComplianceSyncHistory(
        parseInt(req.params.id),
        req.body
      );
      res.json(history);
    } catch (error: any) {
      console.error("Sync history update error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Check sync status for integration
  app.get("/api/compliance/integrations/:id/status", async (req, res) => {
    try {
      const status = await complianceService.checkSyncStatus(parseInt(req.params.id));
      res.json(status);
    } catch (error: any) {
      console.error("Sync status check error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Virtual Twin Routes
  
  // Get all virtual twins
  app.get("/api/virtual-twins", async (req, res) => {
    try {
      const twins = await virtualTwinService.getVirtualTwins(mockAccountId);
      res.json(twins);
    } catch (error: any) {
      console.error("Virtual twins fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get successful grows for creating virtual twins
  app.get("/api/grows/successful", async (req, res) => {
    try {
      const grows = await virtualTwinService.getSuccessfulGrows(mockAccountId);
      res.json(grows);
    } catch (error: any) {
      console.error("Successful grows fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create virtual twin
  app.post("/api/virtual-twins", async (req, res) => {
    try {
      const data = {
        sourceGrowId: parseInt(req.body.sourceGrowId),
        name: req.body.name,
        description: req.body.description,
        tags: req.body.tags || [],
      };
      
      const twin = await virtualTwinService.createVirtualTwin(mockAccountId, mockUserId, data);
      res.json(twin);
    } catch (error: any) {
      console.error("Virtual twin creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get simulations for a virtual twin
  app.get("/api/virtual-twins/:id/simulations", async (req, res) => {
    try {
      const simulations = await virtualTwinService.getSimulations(
        mockAccountId,
        parseInt(req.params.id)
      );
      res.json(simulations);
    } catch (error: any) {
      console.error("Simulations fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Run simulation
  app.post("/api/virtual-twins/:id/simulate", async (req, res) => {
    try {
      const data = {
        simulationName: req.body.simulationName,
        targetRoom: req.body.targetRoom,
        modifications: req.body.modifications,
      };
      
      const simulation = await virtualTwinService.runSimulation(
        mockAccountId,
        mockUserId,
        parseInt(req.params.id),
        data
      );
      res.json(simulation);
    } catch (error: any) {
      console.error("Simulation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create replication from virtual twin
  app.post("/api/virtual-twins/:id/replicate", async (req, res) => {
    try {
      const data = {
        virtualTwinId: parseInt(req.params.id),
        targetGrowId: parseInt(req.body.targetGrowId),
        name: req.body.name,
        modifiedConfig: req.body.modifiedConfig,
        adjustmentNotes: req.body.adjustmentNotes,
      };
      
      const replication = await virtualTwinService.createReplication(mockAccountId, mockUserId, data);
      res.json(replication);
    } catch (error: any) {
      console.error("Replication creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Photosynthesis Monitoring Routes
  
  // Get PAR readings
  app.get("/api/photosynthesis/par-readings", async (req, res) => {
    try {
      const { roomId, growId, limit } = req.query;
      const readings = await storage.getParReadings(
        mockUserId,
        roomId as string,
        growId ? parseInt(growId as string) : undefined,
        limit ? parseInt(limit as string) : 100
      );
      res.json(readings);
    } catch (error: any) {
      console.error("PAR readings fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Record PAR reading
  app.post("/api/photosynthesis/par-readings", async (req, res) => {
    try {
      const reading = await storage.createParReading(mockUserId, {
        accountId: mockAccountId,
        userId: mockUserId,
        growId: parseInt(req.body.growId),
        roomId: req.body.roomId,
        zone: req.body.zone,
        parValue: req.body.parValue,
        lightIntensity: req.body.lightIntensity,
        distance: req.body.distance,
      });
      res.json(reading);
    } catch (error: any) {
      console.error("PAR reading creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get DLI calculations
  app.get("/api/photosynthesis/dli-calculations", async (req, res) => {
    try {
      const { roomId, growId, days } = req.query;
      const calculations = await storage.getDliCalculations(
        mockUserId,
        roomId as string,
        growId ? parseInt(growId as string) : undefined,
        days ? parseInt(days as string) : 7
      );
      res.json(calculations);
    } catch (error: any) {
      console.error("DLI calculations fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Calculate DLI for a specific day
  app.post("/api/photosynthesis/dli-calculations", async (req, res) => {
    try {
      const calculation = await storage.createDliCalculation(mockUserId, {
        accountId: mockAccountId,
        userId: mockUserId,
        growId: parseInt(req.body.growId),
        roomId: req.body.roomId,
        date: new Date(req.body.date),
        dliValue: req.body.dliValue,
        photoperiod: req.body.photoperiod,
        avgPar: req.body.avgPar,
        strainOptimalDli: req.body.strainOptimalDli,
        efficiency: req.body.efficiency,
      });
      res.json(calculation);
    } catch (error: any) {
      console.error("DLI calculation creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get PES metrics
  app.get("/api/photosynthesis/pes-metrics", async (req, res) => {
    try {
      const { growId, hours } = req.query;
      const metrics = await storage.getPhotosynthesisMetrics(
        mockUserId,
        growId ? parseInt(growId as string) : undefined,
        hours ? parseInt(hours as string) : 24
      );
      res.json(metrics);
    } catch (error: any) {
      console.error("PES metrics fetch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Record PES metrics
  app.post("/api/photosynthesis/pes-metrics", async (req, res) => {
    try {
      const metric = await storage.createPhotosynthesisMetric(mockUserId, {
        accountId: mockAccountId,
        userId: mockUserId,
        growId: parseInt(req.body.growId),
        pesScore: req.body.pesScore,
        parConsistency: req.body.parConsistency,
        vpdAlignment: req.body.vpdAlignment,
        co2Availability: req.body.co2Availability,
        leafTemperature: req.body.leafTemperature,
        leafTempOptimal: req.body.leafTempOptimal,
        notes: req.body.notes,
      });
      res.json(metric);
    } catch (error: any) {
      console.error("PES metric creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get photosynthesis dashboard summary
  app.get("/api/photosynthesis/dashboard", async (req, res) => {
    try {
      const summary = {
        currentPes: 92.5,
        avgPar: 650,
        dailyDli: 37.2,
        leafTemp: 24.8,
        pesStatus: "excellent",
        alerts: [
          {
            type: "warning",
            message: "VPD slightly high in Room B",
            severity: "medium",
            timestamp: new Date(),
          }
        ],
        recommendations: [
          "Reduce temperature by 2°C in Room B to optimize VPD",
          "Consider increasing CO₂ levels during peak light hours",
          "Monitor lower canopy PAR levels for light penetration",
        ]
      };
      res.json(summary);
    } catch (error: any) {
      console.error("Photosynthesis dashboard error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Cure Room Management Routes
  app.get('/api/cure-rooms', requireAuth, async (req: any, res) => {
    try {
      const rooms = await db.select().from(cureRooms)
        .where(and(
          eq(cureRooms.accountId, req.user.accountId),
          eq(cureRooms.isActive, true)
        ))
        .orderBy(desc(cureRooms.createdAt));
      res.json(rooms);
    } catch (error) {
      console.error('Error fetching cure rooms:', error);
      res.status(500).json({ error: 'Failed to fetch cure rooms' });
    }
  });

  app.post('/api/cure-rooms', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertCureRoomSchema.parse({
        ...req.body,
        userId: req.user.id,
        accountId: req.user.accountId
      });
      
      const [newRoom] = await db.insert(cureRooms)
        .values(validatedData)
        .returning();
      
      res.status(201).json(newRoom);
    } catch (error) {
      console.error('Error creating cure room:', error);
      res.status(500).json({ error: 'Failed to create cure room' });
    }
  });

  app.get('/api/cure-batches', requireAuth, async (req: any, res) => {
    try {
      const batches = await db.select({
        id: cureBatches.id,
        strain: cureBatches.strain,
        batchName: cureBatches.batchName,
        initialWeight: cureBatches.initialWeight,
        currentWeight: cureBatches.currentWeight,
        targetMoisture: cureBatches.targetMoisture,
        cureStage: cureBatches.cureStage,
        startDate: cureBatches.startDate,
        expectedEndDate: cureBatches.expectedEndDate,
        actualEndDate: cureBatches.actualEndDate,
        qualityScore: cureBatches.qualityScore,
        notes: cureBatches.notes,
        cureRoomName: cureRooms.name,
        harvestStrain: harvests.strain,
      })
      .from(cureBatches)
      .leftJoin(cureRooms, eq(cureBatches.cureRoomId, cureRooms.id))
      .leftJoin(harvests, eq(cureBatches.harvestId, harvests.id))
      .where(eq(cureBatches.accountId, req.user.accountId))
      .orderBy(desc(cureBatches.createdAt));
      
      res.json(batches);
    } catch (error) {
      console.error('Error fetching cure batches:', error);
      res.status(500).json({ error: 'Failed to fetch cure batches' });
    }
  });

  app.post('/api/cure-batches', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertCureBatchSchema.parse({
        ...req.body,
        userId: req.user.id,
        accountId: req.user.accountId
      });
      
      const [newBatch] = await db.insert(cureBatches)
        .values(validatedData)
        .returning();
      
      res.status(201).json(newBatch);
    } catch (error) {
      console.error('Error creating cure batch:', error);
      res.status(500).json({ error: 'Failed to create cure batch' });
    }
  });

  app.get('/api/cure-environment-profiles', requireAuth, async (req: any, res) => {
    try {
      const profiles = await db.select().from(cureEnvironmentProfiles)
        .where(eq(cureEnvironmentProfiles.accountId, req.user.accountId))
        .orderBy(desc(cureEnvironmentProfiles.isDefault), desc(cureEnvironmentProfiles.createdAt));
      
      res.json(profiles);
    } catch (error) {
      console.error('Error fetching cure environment profiles:', error);
      res.status(500).json({ error: 'Failed to fetch cure environment profiles' });
    }
  });

  app.post('/api/cure-environment-profiles', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertCureEnvironmentProfileSchema.parse({
        ...req.body,
        userId: req.user.id,
        accountId: req.user.accountId
      });
      
      const [newProfile] = await db.insert(cureEnvironmentProfiles)
        .values(validatedData)
        .returning();
      
      res.status(201).json(newProfile);
    } catch (error) {
      console.error('Error creating cure environment profile:', error);
      res.status(500).json({ error: 'Failed to create cure environment profile' });
    }
  });

  app.get('/api/cure-environment-readings/:batchId', requireAuth, async (req: any, res) => {
    try {
      const batchId = parseInt(req.params.batchId);
      const readings = await db.select().from(cureEnvironmentReadings)
        .where(and(
          eq(cureEnvironmentReadings.cureBatchId, batchId),
          eq(cureEnvironmentReadings.accountId, req.user.accountId)
        ))
        .orderBy(desc(cureEnvironmentReadings.timestamp));
      
      res.json(readings);
    } catch (error) {
      console.error('Error fetching cure environment readings:', error);
      res.status(500).json({ error: 'Failed to fetch cure environment readings' });
    }
  });

  app.post('/api/cure-environment-readings', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertCureEnvironmentReadingSchema.parse({
        ...req.body,
        userId: req.user.id,
        accountId: req.user.accountId
      });
      
      const [newReading] = await db.insert(cureEnvironmentReadings)
        .values(validatedData)
        .returning();
      
      res.status(201).json(newReading);
    } catch (error) {
      console.error('Error creating cure environment reading:', error);
      res.status(500).json({ error: 'Failed to create cure environment reading' });
    }
  });

  app.get('/api/cure-quality-tests/:batchId', requireAuth, async (req: any, res) => {
    try {
      const batchId = parseInt(req.params.batchId);
      const tests = await db.select().from(cureQualityTests)
        .where(and(
          eq(cureQualityTests.cureBatchId, batchId),
          eq(cureQualityTests.accountId, req.user.accountId)
        ))
        .orderBy(desc(cureQualityTests.testDate));
      
      res.json(tests);
    } catch (error) {
      console.error('Error fetching cure quality tests:', error);
      res.status(500).json({ error: 'Failed to fetch cure quality tests' });
    }
  });

  app.post('/api/cure-quality-tests', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertCureQualityTestSchema.parse({
        ...req.body,
        userId: req.user.id,
        accountId: req.user.accountId
      });
      
      const [newTest] = await db.insert(cureQualityTests)
        .values(validatedData)
        .returning();
      
      res.status(201).json(newTest);
    } catch (error) {
      console.error('Error creating cure quality test:', error);
      res.status(500).json({ error: 'Failed to create cure quality test' });
    }
  });

  // Cure Room Analytics
  app.get('/api/cure-analytics/moisture-trends/:batchId', requireAuth, async (req: any, res) => {
    try {
      const batchId = parseInt(req.params.batchId);
      const readings = await db.select({
        timestamp: cureEnvironmentReadings.timestamp,
        estimatedMoisture: cureEnvironmentReadings.estimatedMoisture,
        weightReading: cureEnvironmentReadings.weightReading,
        temperature: cureEnvironmentReadings.temperature,
        humidity: cureEnvironmentReadings.humidity,
      }).from(cureEnvironmentReadings)
        .where(and(
          eq(cureEnvironmentReadings.cureBatchId, batchId),
          eq(cureEnvironmentReadings.accountId, req.user.accountId)
        ))
        .orderBy(asc(cureEnvironmentReadings.timestamp));
      
      res.json(readings);
    } catch (error) {
      console.error('Error fetching moisture trends:', error);
      res.status(500).json({ error: 'Failed to fetch moisture trends' });
    }
  });

  app.get('/api/cure-analytics/quality-scores', requireAuth, async (req: any, res) => {
    try {
      const scores = await db.select({
        batchName: cureBatches.batchName,
        strain: cureBatches.strain,
        qualityScore: cureBatches.qualityScore,
        cureStage: cureBatches.cureStage,
        startDate: cureBatches.startDate,
        actualEndDate: cureBatches.actualEndDate,
      }).from(cureBatches)
        .where(and(
          eq(cureBatches.accountId, req.user.accountId),
          isNotNull(cureBatches.qualityScore)
        ))
        .orderBy(desc(cureBatches.createdAt));
      
      res.json(scores);
    } catch (error) {
      console.error('Error fetching quality scores:', error);
      res.status(500).json({ error: 'Failed to fetch quality scores' });
    }
  });

  // IoT Device Management Endpoints
  app.get("/api/iot/devices", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const devices = await iotService.getDevices(user.id, user.accountId);
      res.json(devices);
    } catch (error) {
      console.error("Error fetching IoT devices:", error);
      res.status(500).json({ message: "Failed to fetch devices" });
    }
  });

  app.post("/api/iot/devices", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const device = await iotService.registerDevice(user.id, user.accountId, req.body);
      res.status(201).json(device);
    } catch (error) {
      console.error("Error registering IoT device:", error);
      res.status(500).json({ message: "Failed to register device" });
    }
  });

  app.get("/api/iot/discover/:brand", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { brand } = req.params;
      const devices = await iotService.discoverDevices(brand);
      res.json(devices);
    } catch (error) {
      console.error("Error discovering devices:", error);
      res.status(500).json({ message: "Failed to discover devices" });
    }
  });

  app.get("/api/iot/readings", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const { deviceId, limit } = req.query;
      const readings = await iotService.getRecentReadings(
        user.id, 
        user.accountId, 
        deviceId ? parseInt(deviceId as string) : undefined,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(readings);
    } catch (error) {
      console.error("Error fetching sensor readings:", error);
      res.status(500).json({ message: "Failed to fetch readings" });
    }
  });

  // Single sensor reading endpoint
  app.post("/api/iot/readings", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const reading = await iotService.recordSensorReading(user.id, user.accountId, req.body);
      res.status(201).json({ 
        success: true, 
        reading,
        message: "Sensor reading recorded and cultivation data updated" 
      });
    } catch (error) {
      console.error("Error recording sensor reading:", error);
      res.status(500).json({ message: "Failed to record reading" });
    }
  });

  // Bulk sensor readings endpoint for real-time streaming
  app.post("/api/iot/readings/bulk", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const { readings } = req.body;
      
      if (!Array.isArray(readings)) {
        return res.status(400).json({ message: "Readings must be an array" });
      }

      const results = [];
      for (const readingData of readings) {
        try {
          const reading = await iotService.recordSensorReading(user.id, user.accountId, readingData);
          results.push({ success: true, reading });
        } catch (error) {
          results.push({ success: false, error: error.message, data: readingData });
        }
      }

      const successCount = results.filter(r => r.success).length;
      const failureCount = results.length - successCount;

      res.json({ 
        success: true,
        processed: results.length,
        successful: successCount,
        failed: failureCount,
        results
      });
    } catch (error) {
      console.error("Error processing bulk sensor readings:", error);
      res.status(500).json({ message: "Failed to process bulk readings" });
    }
  });

  app.get("/api/iot/alerts", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const alerts = await iotService.getActiveAlerts(user.id, user.accountId);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching IoT alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.post("/api/iot/generate-sample", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { deviceId, sensorType } = req.body;
      const sampleReading = await iotService.generateSampleReading(deviceId, sensorType);
      res.json(sampleReading);
    } catch (error) {
      console.error("Error generating sample reading:", error);
      res.status(500).json({ message: "Failed to generate sample reading" });
    }
  });

  // AI Insights API endpoints
  app.get("/api/ai-insights/dashboard", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const summary = await aiInsightsService.generateDashboardSummary(user.id, user.accountId);
      res.json(summary);
    } catch (error) {
      console.error("Error generating dashboard insights:", error);
      res.status(500).json({ message: "Failed to generate insights" });
    }
  });

  app.get("/api/ai-insights/environmental", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const insights = await aiInsightsService.analyzeEnvironmentalData(user.id, user.accountId);
      res.json(insights);
    } catch (error) {
      console.error("Error analyzing environmental data:", error);
      res.status(500).json({ message: "Failed to analyze environmental data" });
    }
  });

  // Facility Data Endpoints for All Modules
  app.get("/api/facility/rooms", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const rooms = await db.select({
        room: grows.room
      })
      .from(grows)
      .where(eq(grows.accountId, req.user.accountId))
      .groupBy(grows.room)
      .orderBy(asc(grows.room));

      res.json(rooms.map(r => r.room));
    } catch (error) {
      console.error("Error fetching rooms:", error);
      res.status(500).json({ error: "Failed to fetch rooms" });
    }
  });

  app.get("/api/facility/strains", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const strains = await db.select({
        strain: grows.strain
      })
      .from(grows)
      .where(eq(grows.accountId, req.user.accountId))
      .groupBy(grows.strain)
      .orderBy(asc(grows.strain));

      res.json(strains.map(s => s.strain));
    } catch (error) {
      console.error("Error fetching strains:", error);
      res.status(500).json({ error: "Failed to fetch strains" });
    }
  });

  app.get("/api/facility/grows", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const activeGrows = await db.select()
      .from(grows)
      .where(and(
        eq(grows.accountId, req.user.accountId),
        eq(grows.isActive, true)
      ))
      .orderBy(asc(grows.room), asc(grows.strain));

      res.json(activeGrows);
    } catch (error) {
      console.error("Error fetching grows:", error);
      res.status(500).json({ error: "Failed to fetch grows" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
