import { storage } from "./storage";
import type { ComplianceIntegration, TrackAndTrace, DiscrepancyReport } from "@shared/schema";

// Compliance integration service for Metrc, BioTrack, and Canix APIs
export class ComplianceIntegrationService {
  
  // Metrc API integration methods
  async syncWithMetrc(integration: ComplianceIntegration): Promise<{ success: boolean; recordsSynced: number; errors: any[] }> {
    try {
      const syncHistory = await storage.createComplianceSyncHistory({
        userId: integration.userId,
        integrationId: integration.id,
        syncType: 'full',
        direction: 'pull',
        startedAt: new Date(),
        status: 'running'
      });

      // Simulate Metrc API calls
      const metrcData = await this.fetchMetrcData(integration);
      
      let recordsSynced = 0;
      const errors: any[] = [];

      for (const item of metrcData.plants || []) {
        try {
          await storage.createTrackAndTrace({
            userId: integration.userId,
            integrationId: integration.id,
            externalId: item.Id.toString(),
            tagNumber: item.Label,
            itemType: 'plant',
            status: item.PlantState.toLowerCase(),
            location: item.LocationName,
            strain: item.StrainName,
            weight: parseFloat(item.Weight || '0'),
            weightUnit: 'grams',
            lastLocationUpdate: new Date(item.LastModified),
            complianceData: item,
            syncStatus: 'success'
          });
          recordsSynced++;
        } catch (error: any) {
          errors.push({ item: item.Label, error: error.message });
        }
      }

      await storage.updateComplianceSyncHistory(syncHistory.id, {
        completedAt: new Date(),
        status: recordsSynced > 0 ? 'completed' : 'failed',
        recordsProcessed: metrcData.plants?.length || 0,
        recordsSuccessful: recordsSynced,
        recordsFailed: errors.length,
        errorLog: errors,
        summary: {
          plants: recordsSynced,
          packages: 0,
          transfers: 0
        }
      });

      return { success: true, recordsSynced, errors };
    } catch (error) {
      console.error('Metrc sync error:', error);
      return { success: false, recordsSynced: 0, errors: [error.message] };
    }
  }

  private async fetchMetrcData(integration: ComplianceIntegration) {
    // Mock Metrc API response for demonstration
    return {
      plants: [
        {
          Id: 1001,
          Label: "PLANT001",
          PlantState: "Vegetative",
          LocationName: "Veg Room A",
          StrainName: "Purple Haze",
          Weight: "150.5",
          LastModified: "2025-01-01T12:00:00Z"
        },
        {
          Id: 1002,
          Label: "PLANT002", 
          PlantState: "Flowering",
          LocationName: "Flower Room A",
          StrainName: "Amnesia Haze",
          Weight: "280.3",
          LastModified: "2025-01-01T12:00:00Z"
        }
      ]
    };
  }

  // BioTrack API integration methods
  async syncWithBioTrack(integration: ComplianceIntegration): Promise<{ success: boolean; recordsSynced: number; errors: any[] }> {
    try {
      const syncHistory = await storage.createComplianceSyncHistory({
        userId: integration.userId,
        integrationId: integration.id,
        syncType: 'full',
        direction: 'pull',
        startedAt: new Date(),
        status: 'running'
      });

      // Simulate BioTrack API calls
      const biotrackData = await this.fetchBioTrackData(integration);
      
      let recordsSynced = 0;
      const errors: any[] = [];

      for (const inventory of biotrackData.inventory || []) {
        try {
          await storage.createTrackAndTrace({
            userId: integration.userId,
            integrationId: integration.id,
            externalId: inventory.inventory_id.toString(),
            tagNumber: inventory.barcode_id,
            itemType: inventory.inventory_type.toLowerCase(),
            status: inventory.status.toLowerCase(),
            location: inventory.location,
            strain: inventory.strain,
            weight: parseFloat(inventory.usable_weight || '0'),
            weightUnit: 'grams',
            lastLocationUpdate: new Date(inventory.last_updated),
            complianceData: inventory,
            syncStatus: 'success'
          });
          recordsSynced++;
        } catch (error) {
          errors.push({ item: inventory.barcode_id, error: error.message });
        }
      }

      await storage.updateComplianceSyncHistory(syncHistory.id, {
        completedAt: new Date(),
        status: recordsSynced > 0 ? 'completed' : 'failed',
        recordsProcessed: biotrackData.inventory?.length || 0,
        recordsSuccessful: recordsSynced,
        recordsFailed: errors.length,
        errorLog: errors,
        summary: {
          inventory: recordsSynced,
          transfers: 0
        }
      });

      return { success: true, recordsSynced, errors };
    } catch (error) {
      console.error('BioTrack sync error:', error);
      return { success: false, recordsSynced: 0, errors: [error.message] };
    }
  }

  private async fetchBioTrackData(integration: ComplianceIntegration) {
    // Mock BioTrack API response for demonstration
    return {
      inventory: [
        {
          inventory_id: 2001,
          barcode_id: "BT001234",
          inventory_type: "Batch",
          status: "Active",
          location: "Harvest Room",
          strain: "Sour Diesel",
          usable_weight: "2150.0",
          last_updated: "2025-01-01T12:00:00Z"
        },
        {
          inventory_id: 2002,
          barcode_id: "BT001235",
          inventory_type: "Package",
          status: "Packaged", 
          location: "Storage",
          strain: "White Widow",
          usable_weight: "28.5",
          last_updated: "2025-01-01T12:00:00Z"
        }
      ]
    };
  }

  // Canix API integration methods
  async syncWithCanix(integration: ComplianceIntegration): Promise<{ success: boolean; recordsSynced: number; errors: any[] }> {
    try {
      const syncHistory = await storage.createComplianceSyncHistory({
        userId: integration.userId,
        integrationId: integration.id,
        syncType: 'full',
        direction: 'pull',
        startedAt: new Date(),
        status: 'running'
      });

      // Simulate Canix API calls
      const canixData = await this.fetchCanixData(integration);
      
      let recordsSynced = 0;
      const errors: any[] = [];

      for (const asset of canixData.assets || []) {
        try {
          await storage.createTrackAndTrace({
            userId: integration.userId,
            integrationId: integration.id,
            externalId: asset.id.toString(),
            tagNumber: asset.uid,
            itemType: asset.asset_type.toLowerCase(),
            status: asset.status.toLowerCase(),
            location: asset.location_name,
            strain: asset.strain_name,
            weight: parseFloat(asset.weight || '0'),
            weightUnit: 'grams',
            lastLocationUpdate: new Date(asset.updated_at),
            complianceData: asset,
            syncStatus: 'success'
          });
          recordsSynced++;
        } catch (error) {
          errors.push({ item: asset.uid, error: error.message });
        }
      }

      await storage.updateComplianceSyncHistory(syncHistory.id, {
        completedAt: new Date(),
        status: recordsSynced > 0 ? 'completed' : 'failed',
        recordsProcessed: canixData.assets?.length || 0,
        recordsSuccessful: recordsSynced,
        recordsFailed: errors.length,
        errorLog: errors,
        summary: {
          assets: recordsSynced
        }
      });

      return { success: true, recordsSynced, errors };
    } catch (error) {
      console.error('Canix sync error:', error);
      return { success: false, recordsSynced: 0, errors: [error.message] };
    }
  }

  private async fetchCanixData(integration: ComplianceIntegration) {
    // Mock Canix API response for demonstration
    return {
      assets: [
        {
          id: 3001,
          uid: "CX001234",
          asset_type: "Plant",
          status: "Active",
          location_name: "Grow Room 1",
          strain_name: "Blue Dream",
          weight: "95.2",
          updated_at: "2025-01-01T12:00:00Z"
        },
        {
          id: 3002,
          uid: "CX001235",
          asset_type: "Batch",
          status: "Harvested",
          location_name: "Processing",
          strain_name: "OG Kush",
          weight: "1850.7",
          updated_at: "2025-01-01T12:00:00Z"
        }
      ]
    };
  }

  // Discrepancy detection and reporting
  async detectDiscrepancies(userId: number): Promise<DiscrepancyReport[]> {
    const reports: DiscrepancyReport[] = [];

    // Check for missing tags
    const trackRecords = await storage.getTrackAndTrace(userId, 1000);
    const missingTags = trackRecords.filter(record => !record.tagNumber || record.tagNumber === '');
    
    if (missingTags.length > 0) {
      const report = await storage.createDiscrepancyReport({
        userId,
        reportType: 'missing_tags',
        severity: 'high',
        title: `${missingTags.length} Records Missing Tag Numbers`,
        description: `Found ${missingTags.length} track and trace records without proper tag numbers`,
        internalData: { missingTagRecords: missingTags.map(r => r.id) },
        suggestedActions: [
          'Review internal tracking records',
          'Contact compliance system administrator',
          'Update missing tag numbers manually'
        ],
        status: 'open'
      });
      reports.push(report);
    }

    // Check for sync failures
    const syncHistory = await storage.getComplianceSyncHistory(userId, undefined, 50);
    const recentFailures = syncHistory.filter(sync => 
      sync.status === 'failed' && 
      new Date(sync.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000
    );

    if (recentFailures.length > 0) {
      const report = await storage.createDiscrepancyReport({
        userId,
        reportType: 'sync_failure',
        severity: 'medium',
        title: `${recentFailures.length} Sync Failures in Last 24 Hours`,
        description: `Multiple compliance sync operations have failed recently`,
        internalData: { failedSyncs: recentFailures.map(s => s.id) },
        suggestedActions: [
          'Check API credentials',
          'Verify network connectivity',
          'Review error logs',
          'Retry failed syncs'
        ],
        status: 'open'
      });
      reports.push(report);
    }

    return reports;
  }

  // Real-time sync status check
  async checkSyncStatus(integrationId: number): Promise<{ isOnline: boolean; lastSync: Date | null; pendingRecords: number }> {
    const integration = await storage.getComplianceIntegration(integrationId);
    if (!integration) {
      return { isOnline: false, lastSync: null, pendingRecords: 0 };
    }

    const recentSyncHistory = await storage.getComplianceSyncHistory(integration.userId, integrationId, 1);
    const lastSync = recentSyncHistory[0]?.completedAt || null;
    
    // Check for pending records (simplified check)
    const pendingRecords = await storage.getTrackAndTrace(integration.userId, 1000)
      .then(records => records.filter(r => r.syncStatus === 'pending').length);

    const isOnline = integration.isActive && integration.syncStatus !== 'error';

    return { isOnline, lastSync, pendingRecords };
  }
}

export const complianceService = new ComplianceIntegrationService();