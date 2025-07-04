import { db } from "./db";
import { 
  iotDevices, 
  iotSensorReadings, 
  iotDeviceAlerts, 
  iotIntegrationConfigs,
  environmentalReadings,
  photosynthesisMetrics,
  grows
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import axios from "axios";

export class IoTService {
  // Register a new IoT device
  async registerDevice(userId: number, accountId: number, deviceData: any) {
    const [device] = await db
      .insert(iotDevices)
      .values({
        userId,
        accountId,
        growId: deviceData.growId,
        deviceName: deviceData.deviceName,
        brand: deviceData.brand,
        model: deviceData.model,
        serialNumber: deviceData.serialNumber,
        deviceType: deviceData.deviceType,
        location: deviceData.location,
        connectionType: deviceData.connectionType,
        ipAddress: deviceData.ipAddress,
        macAddress: deviceData.macAddress,
        firmwareVersion: deviceData.firmwareVersion,
        connectionStatus: 'online',
        lastSeen: new Date(),
      })
      .returning();

    return device;
  }

  // Get all devices for a user
  async getDevices(userId: number, accountId: number) {
    return await db
      .select()
      .from(iotDevices)
      .where(and(
        eq(iotDevices.userId, userId),
        eq(iotDevices.accountId, accountId),
        eq(iotDevices.isActive, true)
      ));
  }

  // Record sensor reading and auto-populate cultivation data
  async recordSensorReading(userId: number, accountId: number, readingData: any) {
    const [reading] = await db
      .insert(iotSensorReadings)
      .values({
        deviceId: readingData.deviceId,
        userId,
        accountId,
        growId: readingData.growId,
        sensorType: readingData.sensorType,
        value: readingData.value.toString(),
        unit: readingData.unit,
        location: readingData.location,
        calibrationOffset: readingData.calibrationOffset?.toString() || "0",
        qualityScore: readingData.qualityScore?.toString() || "1.0",
        alertTriggered: readingData.alertTriggered || false,
        rawData: readingData.rawData,
      })
      .returning();

    // Auto-populate cultivation analytics from sensor data
    await this.autoPopulateCultivationData(userId, accountId, readingData, reading);

    return reading;
  }

  // Auto-populate cultivation data from IoT sensor readings
  private async autoPopulateCultivationData(userId: number, accountId: number, sensorData: any, reading: any) {
    try {
      // Find active grows for this location/room
      const activeGrows = await db
        .select()
        .from(grows)
        .where(and(
          eq(grows.userId, userId),
          eq(grows.accountId, accountId),
          eq(grows.isActive, true),
          eq(grows.room, sensorData.location || 'default')
        ));

      for (const grow of activeGrows) {
        // Auto-populate environmental readings
        await this.createEnvironmentalReading(grow.id, sensorData);
        
        // Auto-populate photosynthesis metrics for light sensors
        if (['light_intensity', 'par', 'ppfd', 'dli'].includes(sensorData.sensorType)) {
          await this.createPhotosynthesisMetric(userId, accountId, grow.id, sensorData);
        }
      }
    } catch (error) {
      console.error('Error auto-populating cultivation data:', error);
    }
  }

  // Create environmental reading from sensor data
  private async createEnvironmentalReading(growId: number, sensorData: any) {
    try {
      const environmentalData: any = {
        growId,
        timestamp: new Date(),
      };

      // Map sensor types to environmental fields
      switch (sensorData.sensorType.toLowerCase()) {
        case 'temperature':
          environmentalData.temperature = parseFloat(sensorData.value);
          break;
        case 'humidity':
          environmentalData.humidity = parseFloat(sensorData.value);
          break;
        case 'co2':
          environmentalData.co2Level = parseInt(sensorData.value);
          break;
        case 'light_intensity':
        case 'par':
        case 'ppfd':
          environmentalData.lightIntensity = parseInt(sensorData.value);
          break;
        case 'ph':
          environmentalData.ph = parseFloat(sensorData.value);
          break;
        case 'airflow':
          environmentalData.airflow = parseFloat(sensorData.value);
          break;
      }

      // Only insert if we have environmental data to record
      if (Object.keys(environmentalData).length > 2) {
        await db.insert(environmentalReadings).values(environmentalData);
        console.log(`Auto-populated environmental reading for grow ${growId}: ${sensorData.sensorType} = ${sensorData.value}`);
      }
    } catch (error) {
      console.error('Error creating environmental reading:', error);
    }
  }

  // Create photosynthesis metric from light sensor data
  private async createPhotosynthesisMetric(userId: number, accountId: number, growId: number, sensorData: any) {
    try {
      const photosynthesisData: any = {
        accountId,
        userId,
        growId,
        measurementDate: new Date(),
        lightSource: 'iot_sensor',
        measurementMethod: 'automated',
      };

      // Map light sensor data
      switch (sensorData.sensorType.toLowerCase()) {
        case 'light_intensity':
        case 'par':
        case 'ppfd':
          photosynthesisData.ppfd = parseFloat(sensorData.value);
          // Calculate DLI assuming 12-hour photoperiod
          photosynthesisData.dli = (parseFloat(sensorData.value) * 12 * 3600) / 1000000;
          break;
        case 'dli':
          photosynthesisData.dli = parseFloat(sensorData.value);
          // Calculate PPFD from DLI
          photosynthesisData.ppfd = (parseFloat(sensorData.value) * 1000000) / (12 * 3600);
          break;
      }

      // Get recent CO2 reading for enhanced metrics
      const recentCo2 = await db
        .select()
        .from(iotSensorReadings)
        .where(and(
          eq(iotSensorReadings.userId, userId),
          eq(iotSensorReadings.accountId, accountId),
          eq(iotSensorReadings.sensorType, 'co2'),
          eq(iotSensorReadings.location, sensorData.location || 'default')
        ))
        .orderBy(desc(iotSensorReadings.timestamp))
        .limit(1);

      if (recentCo2.length > 0) {
        photosynthesisData.co2Concentration = parseInt(recentCo2[0].value);
      }

      await db.insert(photosynthesisMetrics).values(photosynthesisData);
      console.log(`Auto-populated photosynthesis metric for grow ${growId}: PPFD=${photosynthesisData.ppfd}, DLI=${photosynthesisData.dli}`);
    } catch (error) {
      console.error('Error creating photosynthesis metric:', error);
    }
  }

  // Get recent sensor readings
  async getRecentReadings(userId: number, accountId: number, deviceId?: number, limit = 100) {
    let query = db
      .select()
      .from(iotSensorReadings)
      .where(and(
        eq(iotSensorReadings.userId, userId),
        eq(iotSensorReadings.accountId, accountId)
      ));

    if (deviceId) {
      const whereCondition = and(
        eq(iotSensorReadings.userId, userId),
        eq(iotSensorReadings.accountId, accountId),
        eq(iotSensorReadings.deviceId, deviceId)
      );
      query = db.select().from(iotSensorReadings).where(whereCondition);
    }

    return await query
      .orderBy(desc(iotSensorReadings.timestamp))
      .limit(limit);
  }

  // Create device alert
  async createAlert(userId: number, accountId: number, alertData: any) {
    const [alert] = await db
      .insert(iotDeviceAlerts)
      .values({
        deviceId: alertData.deviceId,
        userId,
        accountId,
        alertType: alertData.alertType,
        severity: alertData.severity,
        message: alertData.message,
        isResolved: false,
      })
      .returning();

    return alert;
  }

  // Get active alerts
  async getActiveAlerts(userId: number, accountId: number) {
    return await db
      .select()
      .from(iotDeviceAlerts)
      .where(and(
        eq(iotDeviceAlerts.userId, userId),
        eq(iotDeviceAlerts.accountId, accountId),
        eq(iotDeviceAlerts.isResolved, false)
      ))
      .orderBy(desc(iotDeviceAlerts.createdAt));
  }

  // Save integration configuration
  async saveIntegrationConfig(userId: number, accountId: number, configData: any) {
    const [config] = await db
      .insert(iotIntegrationConfigs)
      .values({
        userId,
        accountId,
        brand: configData.brand,
        apiKey: configData.apiKey,
        apiSecret: configData.apiSecret,
        baseUrl: configData.baseUrl,
        webhookUrl: configData.webhookUrl,
        pollingInterval: configData.pollingInterval || 60,
        isEnabled: true,
        configurationJson: configData.configurationJson,
      })
      .returning();

    return config;
  }

  // Get integration configurations
  async getIntegrationConfigs(userId: number, accountId: number) {
    return await db
      .select()
      .from(iotIntegrationConfigs)
      .where(and(
        eq(iotIntegrationConfigs.userId, userId),
        eq(iotIntegrationConfigs.accountId, accountId),
        eq(iotIntegrationConfigs.isEnabled, true)
      ));
  }

  // Simulate device discovery for demo purposes
  async discoverDevices(brand: string) {
    const deviceTemplates = {
      'trolmaster': [
        {
          name: 'Tent-A Controller',
          model: 'Hydro-X Pro',
          deviceType: 'controller',
          sensors: ['temperature', 'humidity', 'co2', 'light']
        },
        {
          name: 'Room-B Sensor',
          model: 'WCS-1',
          deviceType: 'sensor',
          sensors: ['temperature', 'humidity']
        }
      ],
      'pulse': [
        {
          name: 'Pulse One',
          model: 'Vision Pro',
          deviceType: 'sensor',
          sensors: ['temperature', 'humidity', 'vpd', 'light']
        }
      ],
      'ac infinity': [
        {
          name: 'CloudLab Fan',
          model: 'S6',
          deviceType: 'fan',
          sensors: ['temperature', 'humidity', 'fan_speed']
        }
      ]
    };

    const templates = deviceTemplates[brand.toLowerCase()] || [];
    
    return templates.map((template, index) => ({
      ...template,
      serialNumber: `${brand.toUpperCase()}-${Date.now()}-${index}`,
      macAddress: this.generateMacAddress(),
      ipAddress: `192.168.1.${100 + index}`,
      firmwareVersion: '2.1.4',
      connectionType: 'wifi',
      location: 'Grow Room A'
    }));
  }

  private generateMacAddress(): string {
    return Array(6).fill(0).map(() => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join(':');
  }

  // Generate sample sensor data for demo
  async generateSampleReading(deviceId: number, sensorType: string) {
    const ranges = {
      temperature: { min: 20, max: 28, unit: '°C' },
      humidity: { min: 45, max: 65, unit: '%' },
      co2: { min: 800, max: 1200, unit: 'ppm' },
      light: { min: 200, max: 800, unit: 'PPFD' },
      ph: { min: 5.5, max: 6.5, unit: 'pH' },
      ec: { min: 1.2, max: 2.0, unit: 'mS/cm' },
      vpd: { min: 0.8, max: 1.2, unit: 'kPa' },
      fan_speed: { min: 30, max: 90, unit: '%' }
    };

    const range = ranges[sensorType] || { min: 0, max: 100, unit: 'units' };
    const value = Math.random() * (range.max - range.min) + range.min;

    return {
      deviceId,
      sensorType,
      value: Number(value.toFixed(2)),
      unit: range.unit,
      qualityScore: 0.95 + Math.random() * 0.05, // 95-100% quality
      timestamp: new Date()
    };
  }

  // Update device status
  async updateDeviceStatus(deviceId: number, status: string) {
    await db
      .update(iotDevices)
      .set({
        connectionStatus: status,
        lastSeen: new Date()
      })
      .where(eq(iotDevices.id, deviceId));
  }
}

export const iotService = new IoTService();