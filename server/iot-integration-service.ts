import { db } from "./db";
import { iotDevices, iotSensorReadings, iotDeviceAlerts, iotIntegrationConfigs } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import axios from "axios";
import WebSocket from "ws";

export interface SensorReading {
  deviceId: string;
  sensorType: string;
  value: number;
  unit: string;
  location?: string;
  timestamp?: Date;
  rawData?: any;
}

export interface DeviceInfo {
  name: string;
  brand: string;
  model: string;
  serialNumber: string;
  deviceType: string;
  location: string;
  connectionType: string;
  ipAddress?: string;
  macAddress?: string;
  firmwareVersion?: string;
}

// Abstract base class for IoT integrations
abstract class IoTIntegration {
  protected brand: string;
  protected config: any;

  constructor(brand: string, config: any) {
    this.brand = brand;
    this.config = config;
  }

  abstract authenticate(): Promise<boolean>;
  abstract discoverDevices(): Promise<DeviceInfo[]>;
  abstract getDeviceReadings(deviceId: string): Promise<SensorReading[]>;
  abstract setupWebSocketConnection(onReading: (reading: SensorReading) => void): Promise<void>;
  abstract sendCommand(deviceId: string, command: string, parameters?: any): Promise<boolean>;
}

// Trolmaster Integration
class TrolmasterIntegration extends IoTIntegration {
  private wsConnection?: WebSocket;
  private authToken?: string;

  async authenticate(): Promise<boolean> {
    try {
      const response = await axios.post(`${this.config.baseUrl}/api/auth/login`, {
        username: this.config.username,
        password: this.config.password,
      });
      
      this.authToken = response.data.token;
      return true;
    } catch (error) {
      console.error('Trolmaster authentication failed:', error);
      return false;
    }
  }

  async discoverDevices(): Promise<DeviceInfo[]> {
    if (!this.authToken) {
      await this.authenticate();
    }

    try {
      const response = await axios.get(`${this.config.baseUrl}/api/devices`, {
        headers: { Authorization: `Bearer ${this.authToken}` }
      });

      return response.data.devices.map((device: any) => ({
        name: device.name,
        brand: 'Trolmaster',
        model: device.model,
        serialNumber: device.serial,
        deviceType: device.type,
        location: device.location,
        connectionType: 'wifi',
        ipAddress: device.ip,
        macAddress: device.mac,
        firmwareVersion: device.firmware,
      }));
    } catch (error) {
      console.error('Failed to discover Trolmaster devices:', error);
      return [];
    }
  }

  async getDeviceReadings(deviceId: string): Promise<SensorReading[]> {
    try {
      const response = await axios.get(`${this.config.baseUrl}/api/devices/${deviceId}/readings`, {
        headers: { Authorization: `Bearer ${this.authToken}` }
      });

      return response.data.readings.map((reading: any) => ({
        deviceId,
        sensorType: reading.sensor_type,
        value: reading.value,
        unit: reading.unit,
        location: reading.location,
        timestamp: new Date(reading.timestamp),
        rawData: reading,
      }));
    } catch (error) {
      console.error('Failed to get Trolmaster readings:', error);
      return [];
    }
  }

  async setupWebSocketConnection(onReading: (reading: SensorReading) => void): Promise<void> {
    try {
      this.wsConnection = new WebSocket(`${this.config.wsUrl}?token=${this.authToken}`);
      
      this.wsConnection.on('message', (data) => {
        const message = JSON.parse(data.toString());
        if (message.type === 'sensor_reading') {
          onReading({
            deviceId: message.device_id,
            sensorType: message.sensor_type,
            value: message.value,
            unit: message.unit,
            location: message.location,
            timestamp: new Date(message.timestamp),
            rawData: message,
          });
        }
      });

      this.wsConnection.on('error', (error) => {
        console.error('Trolmaster WebSocket error:', error);
      });
    } catch (error) {
      console.error('Failed to setup Trolmaster WebSocket:', error);
    }
  }

  async sendCommand(deviceId: string, command: string, parameters?: any): Promise<boolean> {
    try {
      await axios.post(`${this.config.baseUrl}/api/devices/${deviceId}/commands`, {
        command,
        parameters,
      }, {
        headers: { Authorization: `Bearer ${this.authToken}` }
      });
      return true;
    } catch (error) {
      console.error('Failed to send Trolmaster command:', error);
      return false;
    }
  }
}

// Pulse Integration (popular sensor brand)
class PulseIntegration extends IoTIntegration {
  private wsConnection?: WebSocket;

  async authenticate(): Promise<boolean> {
    try {
      const response = await axios.post(`${this.config.baseUrl}/oauth/token`, {
        grant_type: 'client_credentials',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
      });
      
      this.config.accessToken = response.data.access_token;
      return true;
    } catch (error) {
      console.error('Pulse authentication failed:', error);
      return false;
    }
  }

  async discoverDevices(): Promise<DeviceInfo[]> {
    try {
      const response = await axios.get(`${this.config.baseUrl}/v1/organizations/${this.config.orgId}/devices`, {
        headers: { Authorization: `Bearer ${this.config.accessToken}` }
      });

      return response.data.devices.map((device: any) => ({
        name: device.name,
        brand: 'Pulse',
        model: device.device_type,
        serialNumber: device.id,
        deviceType: 'sensor',
        location: device.location?.name || 'Unknown',
        connectionType: 'wifi',
        firmwareVersion: device.firmware_version,
      }));
    } catch (error) {
      console.error('Failed to discover Pulse devices:', error);
      return [];
    }
  }

  async getDeviceReadings(deviceId: string): Promise<SensorReading[]> {
    try {
      const response = await axios.get(`${this.config.baseUrl}/v1/devices/${deviceId}/measurements`, {
        headers: { Authorization: `Bearer ${this.config.accessToken}` },
        params: { limit: 100, order: 'desc' }
      });

      const readings: SensorReading[] = [];
      
      response.data.measurements.forEach((measurement: any) => {
        if (measurement.temperature) {
          readings.push({
            deviceId,
            sensorType: 'temperature',
            value: measurement.temperature,
            unit: '°C',
            timestamp: new Date(measurement.timestamp),
            rawData: measurement,
          });
        }
        if (measurement.humidity) {
          readings.push({
            deviceId,
            sensorType: 'humidity',
            value: measurement.humidity,
            unit: '%',
            timestamp: new Date(measurement.timestamp),
            rawData: measurement,
          });
        }
        if (measurement.vpd) {
          readings.push({
            deviceId,
            sensorType: 'vpd',
            value: measurement.vpd,
            unit: 'kPa',
            timestamp: new Date(measurement.timestamp),
            rawData: measurement,
          });
        }
      });

      return readings;
    } catch (error) {
      console.error('Failed to get Pulse readings:', error);
      return [];
    }
  }

  async setupWebSocketConnection(onReading: (reading: SensorReading) => void): Promise<void> {
    // Pulse typically uses HTTP polling rather than WebSocket
    const pollInterval = setInterval(async () => {
      try {
        const devices = await this.discoverDevices();
        for (const device of devices) {
          const readings = await this.getDeviceReadings(device.serialNumber);
          readings.forEach(onReading);
        }
      } catch (error) {
        console.error('Pulse polling error:', error);
      }
    }, this.config.pollingInterval * 1000);

    // Store interval for cleanup
    this.config.pollInterval = pollInterval;
  }

  async sendCommand(deviceId: string, command: string, parameters?: any): Promise<boolean> {
    // Pulse devices are primarily sensors and don't accept commands
    console.log('Pulse devices do not support commands');
    return false;
  }
}

// AC Infinity Integration (fans and controllers)
class ACInfinityIntegration extends IoTIntegration {
  async authenticate(): Promise<boolean> {
    try {
      const response = await axios.post(`${this.config.baseUrl}/api/auth`, {
        email: this.config.email,
        password: this.config.password,
      });
      
      this.config.sessionToken = response.data.session_token;
      return true;
    } catch (error) {
      console.error('AC Infinity authentication failed:', error);
      return false;
    }
  }

  async discoverDevices(): Promise<DeviceInfo[]> {
    try {
      const response = await axios.get(`${this.config.baseUrl}/api/user/devices`, {
        headers: { 'Session-Token': this.config.sessionToken }
      });

      return response.data.devices.map((device: any) => ({
        name: device.device_name,
        brand: 'AC Infinity',
        model: device.product_name,
        serialNumber: device.mac_addr,
        deviceType: device.device_type,
        location: device.device_location || 'Unknown',
        connectionType: 'wifi',
        macAddress: device.mac_addr,
        firmwareVersion: device.firmware_version,
      }));
    } catch (error) {
      console.error('Failed to discover AC Infinity devices:', error);
      return [];
    }
  }

  async getDeviceReadings(deviceId: string): Promise<SensorReading[]> {
    try {
      const response = await axios.get(`${this.config.baseUrl}/api/user/device/${deviceId}/sensor-data`, {
        headers: { 'Session-Token': this.config.sessionToken }
      });

      const readings: SensorReading[] = [];
      const data = response.data;

      if (data.temperature !== undefined) {
        readings.push({
          deviceId,
          sensorType: 'temperature',
          value: data.temperature,
          unit: '°F',
          timestamp: new Date(data.timestamp),
          rawData: data,
        });
      }

      if (data.humidity !== undefined) {
        readings.push({
          deviceId,
          sensorType: 'humidity',
          value: data.humidity,
          unit: '%',
          timestamp: new Date(data.timestamp),
          rawData: data,
        });
      }

      if (data.fan_speed !== undefined) {
        readings.push({
          deviceId,
          sensorType: 'fan_speed',
          value: data.fan_speed,
          unit: '%',
          timestamp: new Date(data.timestamp),
          rawData: data,
        });
      }

      return readings;
    } catch (error) {
      console.error('Failed to get AC Infinity readings:', error);
      return [];
    }
  }

  async setupWebSocketConnection(onReading: (reading: SensorReading) => void): Promise<void> {
    // AC Infinity uses HTTP polling
    const pollInterval = setInterval(async () => {
      try {
        const devices = await this.discoverDevices();
        for (const device of devices) {
          const readings = await this.getDeviceReadings(device.macAddress!);
          readings.forEach(onReading);
        }
      } catch (error) {
        console.error('AC Infinity polling error:', error);
      }
    }, this.config.pollingInterval * 1000);

    this.config.pollInterval = pollInterval;
  }

  async sendCommand(deviceId: string, command: string, parameters?: any): Promise<boolean> {
    try {
      await axios.post(`${this.config.baseUrl}/api/user/device/${deviceId}/control`, {
        command,
        ...parameters,
      }, {
        headers: { 'Session-Token': this.config.sessionToken }
      });
      return true;
    } catch (error) {
      console.error('Failed to send AC Infinity command:', error);
      return false;
    }
  }
}

// Main IoT Integration Service
export class IoTIntegrationService {
  private integrations: Map<string, IoTIntegration> = new Map();
  private activeConnections: Map<number, WebSocket> = new Map();

  async initializeIntegration(userId: number, accountId: number, brand: string): Promise<boolean> {
    try {
      // Get integration config from database
      const [config] = await db
        .select()
        .from(iotIntegrationConfigs)
        .where(and(
          eq(iotIntegrationConfigs.userId, userId),
          eq(iotIntegrationConfigs.accountId, accountId),
          eq(iotIntegrationConfigs.brand, brand)
        ));

      if (!config) {
        throw new Error(`No configuration found for ${brand}`);
      }

      let integration: IoTIntegration;

      switch (brand.toLowerCase()) {
        case 'trolmaster':
          integration = new TrolmasterIntegration(brand, {
            baseUrl: config.baseUrl,
            wsUrl: config.webhookUrl,
            username: config.apiKey,
            password: config.apiSecret,
            pollingInterval: config.pollingInterval,
          });
          break;
        
        case 'pulse':
          integration = new PulseIntegration(brand, {
            baseUrl: config.baseUrl || 'https://api.pulsegrow.com',
            clientId: config.apiKey,
            clientSecret: config.apiSecret,
            orgId: (config.configurationJson as any)?.orgId,
            pollingInterval: config.pollingInterval,
          });
          break;
        
        case 'ac infinity':
          integration = new ACInfinityIntegration(brand, {
            baseUrl: config.baseUrl || 'https://www.acinfinityinc.com',
            email: config.apiKey,
            password: config.apiSecret,
            pollingInterval: config.pollingInterval,
          });
          break;
        
        default:
          throw new Error(`Unsupported brand: ${brand}`);
      }

      const authenticated = await integration.authenticate();
      if (!authenticated) {
        throw new Error(`Failed to authenticate with ${brand}`);
      }

      this.integrations.set(`${userId}-${brand}`, integration);

      // Setup real-time data collection
      await integration.setupWebSocketConnection(async (reading) => {
        await this.processSensorReading(userId, accountId, reading);
      });

      // Update last sync time
      await db
        .update(iotIntegrationConfigs)
        .set({ 
          lastSync: new Date(),
          syncErrors: 0 
        })
        .where(eq(iotIntegrationConfigs.id, config.id));

      return true;
    } catch (error) {
      console.error(`Failed to initialize ${brand} integration:`, error);
      
      // Update sync errors
      const [currentConfig] = await db
        .select({ syncErrors: iotIntegrationConfigs.syncErrors })
        .from(iotIntegrationConfigs)
        .where(and(
          eq(iotIntegrationConfigs.userId, userId),
          eq(iotIntegrationConfigs.brand, brand)
        ));

      await db
        .update(iotIntegrationConfigs)
        .set({ 
          syncErrors: (currentConfig?.syncErrors || 0) + 1
        })
        .where(and(
          eq(iotIntegrationConfigs.userId, userId),
          eq(iotIntegrationConfigs.brand, brand)
        ));

      return false;
    }
  }

  async discoverDevices(userId: number, accountId: number, brand: string): Promise<DeviceInfo[]> {
    const integration = this.integrations.get(`${userId}-${brand}`);
    if (!integration) {
      throw new Error(`Integration not initialized for ${brand}`);
    }

    return await integration.discoverDevices();
  }

  async registerDevice(userId: number, accountId: number, deviceInfo: DeviceInfo, growId?: number): Promise<number> {
    const [device] = await db
      .insert(iotDevices)
      .values({
        userId,
        accountId,
        growId,
        deviceName: deviceInfo.name,
        brand: deviceInfo.brand,
        model: deviceInfo.model,
        serialNumber: deviceInfo.serialNumber,
        deviceType: deviceInfo.deviceType,
        location: deviceInfo.location,
        connectionType: deviceInfo.connectionType,
        ipAddress: deviceInfo.ipAddress,
        macAddress: deviceInfo.macAddress,
        firmwareVersion: deviceInfo.firmwareVersion,
        connectionStatus: 'online',
        lastSeen: new Date(),
      })
      .returning({ id: iotDevices.id });

    return device.id;
  }

  async processSensorReading(userId: number, accountId: number, reading: SensorReading): Promise<void> {
    try {
      // Find device in database
      const [device] = await db
        .select()
        .from(iotDevices)
        .where(and(
          eq(iotDevices.userId, userId),
          eq(iotDevices.serialNumber, reading.deviceId)
        ));

      if (!device) {
        console.warn(`Device not found for reading: ${reading.deviceId}`);
        return;
      }

      // Insert sensor reading
      await db
        .insert(iotSensorReadings)
        .values({
          deviceId: device.id,
          userId,
          accountId,
          growId: device.growId,
          sensorType: reading.sensorType,
          value: reading.value.toString(),
          unit: reading.unit,
          location: reading.location || device.location,
          rawData: reading.rawData,
        });

      // Update device last seen
      await db
        .update(iotDevices)
        .set({ 
          lastSeen: new Date(),
          connectionStatus: 'online' 
        })
        .where(eq(iotDevices.id, device.id));

      // Check for alerts (threshold violations, etc.)
      await this.checkForAlerts(device.id, reading);

    } catch (error) {
      console.error('Failed to process sensor reading:', error);
    }
  }

  private async checkForAlerts(deviceId: number, reading: SensorReading): Promise<void> {
    // Define critical thresholds
    const thresholds = {
      temperature: { min: 15, max: 35 }, // °C
      humidity: { min: 40, max: 70 }, // %
      co2: { min: 400, max: 1500 }, // ppm
    };

    const threshold = thresholds[reading.sensorType as keyof typeof thresholds];
    if (!threshold) return;

    let alertType = '';
    let severity = 'medium';

    if (reading.value < threshold.min) {
      alertType = `${reading.sensorType}_low`;
      severity = reading.value < threshold.min * 0.8 ? 'high' : 'medium';
    } else if (reading.value > threshold.max) {
      alertType = `${reading.sensorType}_high`;
      severity = reading.value > threshold.max * 1.2 ? 'high' : 'medium';
    }

    if (alertType) {
      const [device] = await db
        .select()
        .from(iotDevices)
        .where(eq(iotDevices.id, deviceId));

      await db
        .insert(iotDeviceAlerts)
        .values({
          deviceId,
          userId: device.userId,
          accountId: device.accountId,
          alertType,
          severity: severity as 'low' | 'medium' | 'high' | 'critical',
          message: `${reading.sensorType} reading of ${reading.value}${reading.unit} is outside normal range (${threshold.min}-${threshold.max}${reading.unit})`,
        });
    }
  }

  async sendDeviceCommand(userId: number, brand: string, deviceId: string, command: string, parameters?: any): Promise<boolean> {
    const integration = this.integrations.get(`${userId}-${brand}`);
    if (!integration) {
      throw new Error(`Integration not initialized for ${brand}`);
    }

    return await integration.sendCommand(deviceId, command, parameters);
  }

  async getDeviceStatus(userId: number, accountId: number): Promise<any[]> {
    const devices = await db
      .select()
      .from(iotDevices)
      .where(and(
        eq(iotDevices.userId, userId),
        eq(iotDevices.accountId, accountId),
        eq(iotDevices.isActive, true)
      ));

    return devices.map(device => ({
      ...device,
      status: device.lastSeen && new Date().getTime() - device.lastSeen.getTime() < 300000 ? 'online' : 'offline'
    }));
  }

  async getRecentReadings(userId: number, accountId: number, deviceId?: number, limit = 100): Promise<any[]> {
    let query = db
      .select()
      .from(iotSensorReadings)
      .where(and(
        eq(iotSensorReadings.userId, userId),
        eq(iotSensorReadings.accountId, accountId)
      ));

    if (deviceId) {
      query = query.where(eq(iotSensorReadings.deviceId, deviceId));
    }

    return await query
      .orderBy(desc(iotSensorReadings.timestamp))
      .limit(limit);
  }
}

export const iotIntegrationService = new IoTIntegrationService();