import { db } from "../server/db";
import { 
  complianceIntegrations, trackAndTrace, auditLogs, discrepancyReports, complianceSyncHistory
} from "../shared/schema";

async function seedComplianceData() {
  console.log("🌱 Seeding compliance integration data...");

  try {
    // Seed compliance integrations
    const integrations = await db.insert(complianceIntegrations).values([
      {
        userId: 3, // Mock user ID
        provider: 'metrc',
        facilityLicense: 'CA-LIC-001234',
        apiKey: 'metrc_api_key_encrypted',
        apiSecret: 'metrc_api_secret_encrypted',
        baseUrl: 'https://api-ca.metrc.com',
        isActive: true,
        lastSyncAt: new Date('2025-07-02T08:00:00Z'),
        syncStatus: 'success',
        syncError: null,
        createdAt: new Date('2025-06-15T10:00:00Z'),
        updatedAt: new Date('2025-07-02T08:00:00Z')
      },
      {
        userId: 3,
        provider: 'biotrack',
        facilityLicense: 'WA-LIC-005678',
        apiKey: 'biotrack_api_key_encrypted',
        apiSecret: null,
        baseUrl: 'https://wslcb.biotrackthc.net',
        isActive: true,
        lastSyncAt: new Date('2025-07-02T07:30:00Z'),
        syncStatus: 'success',
        syncError: null,
        createdAt: new Date('2025-06-20T14:00:00Z'),
        updatedAt: new Date('2025-07-02T07:30:00Z')
      },
      {
        userId: 3,
        provider: 'canix',
        facilityLicense: 'CO-LIC-009876',
        apiKey: 'canix_api_key_encrypted',
        apiSecret: 'canix_api_secret_encrypted',
        baseUrl: 'https://api.canix.com',
        isActive: false,
        lastSyncAt: new Date('2025-07-01T18:00:00Z'),
        syncStatus: 'error',
        syncError: 'Authentication failed - API key may be invalid',
        createdAt: new Date('2025-06-25T09:00:00Z'),
        updatedAt: new Date('2025-07-01T18:00:00Z')
      }
    ]).returning();

    console.log(`✅ Created ${integrations.length} compliance integrations`);

    // Seed track and trace records
    const trackAndTraceRecords = await db.insert(trackAndTrace).values([
      {
        userId: 3,
        integrationId: integrations[0].id, // Metrc integration
        externalId: 'METRC-001',
        tagNumber: 'PLANT001',
        itemType: 'plant',
        status: 'vegetative',
        location: 'Veg Room A',
        strain: 'Purple Haze',
        weight: 150.5,
        weightUnit: 'grams',
        lastLocationUpdate: new Date('2025-07-02T07:00:00Z'),
        complianceData: {
          Id: 1001,
          Label: "PLANT001",
          PlantState: "Vegetative",
          LocationName: "Veg Room A",
          StrainName: "Purple Haze",
          Weight: "150.5",
          LastModified: "2025-07-02T07:00:00Z"
        },
        syncStatus: 'success',
        createdAt: new Date('2025-07-01T10:00:00Z'),
        updatedAt: new Date('2025-07-02T07:00:00Z')
      },
      {
        userId: 3,
        integrationId: integrations[0].id,
        externalId: 'METRC-002',
        tagNumber: 'PLANT002',
        itemType: 'plant',
        status: 'flowering',
        location: 'Flower Room A',
        strain: 'Amnesia Haze',
        weight: 280.3,
        weightUnit: 'grams',
        lastLocationUpdate: new Date('2025-07-02T07:00:00Z'),
        complianceData: {
          Id: 1002,
          Label: "PLANT002",
          PlantState: "Flowering",
          LocationName: "Flower Room A",
          StrainName: "Amnesia Haze",
          Weight: "280.3",
          LastModified: "2025-07-02T07:00:00Z"
        },
        syncStatus: 'success',
        createdAt: new Date('2025-07-01T10:00:00Z'),
        updatedAt: new Date('2025-07-02T07:00:00Z')
      },
      {
        userId: 3,
        integrationId: integrations[1].id, // BioTrack integration
        externalId: 'BT-001',
        tagNumber: 'BT001234',
        itemType: 'batch',
        status: 'active',
        location: 'Harvest Room',
        strain: 'Sour Diesel',
        weight: 2150.0,
        weightUnit: 'grams',
        lastLocationUpdate: new Date('2025-07-02T06:30:00Z'),
        complianceData: {
          inventory_id: 2001,
          barcode_id: "BT001234",
          inventory_type: "Batch",
          status: "Active",
          location: "Harvest Room",
          strain: "Sour Diesel",
          usable_weight: "2150.0",
          last_updated: "2025-07-02T06:30:00Z"
        },
        syncStatus: 'success',
        createdAt: new Date('2025-07-01T11:00:00Z'),
        updatedAt: new Date('2025-07-02T06:30:00Z')
      },
      {
        userId: 3,
        integrationId: integrations[1].id,
        externalId: 'BT-002',
        tagNumber: 'BT001235',
        itemType: 'package',
        status: 'packaged',
        location: 'Storage',
        strain: 'White Widow',
        weight: 28.5,
        weightUnit: 'grams',
        lastLocationUpdate: new Date('2025-07-02T06:30:00Z'),
        complianceData: {
          inventory_id: 2002,
          barcode_id: "BT001235",
          inventory_type: "Package",
          status: "Packaged",
          location: "Storage",
          strain: "White Widow",
          usable_weight: "28.5",
          last_updated: "2025-07-02T06:30:00Z"
        },
        syncStatus: 'success',
        createdAt: new Date('2025-07-01T11:00:00Z'),
        updatedAt: new Date('2025-07-02T06:30:00Z')
      },
      {
        userId: 3,
        integrationId: integrations[2].id, // Canix integration
        externalId: 'CX-001',
        tagNumber: 'CX001234',
        itemType: 'plant',
        status: 'active',
        location: 'Grow Room 1',
        strain: 'Blue Dream',
        weight: 95.2,
        weightUnit: 'grams',
        lastLocationUpdate: new Date('2025-07-01T16:00:00Z'),
        complianceData: {
          id: 3001,
          uid: "CX001234",
          asset_type: "Plant",
          status: "Active",
          location_name: "Grow Room 1",
          strain_name: "Blue Dream",
          weight: "95.2",
          updated_at: "2025-07-01T16:00:00Z"
        },
        syncStatus: 'pending',
        createdAt: new Date('2025-06-30T09:00:00Z'),
        updatedAt: new Date('2025-07-01T16:00:00Z')
      }
    ]).returning();

    console.log(`✅ Created ${trackAndTraceRecords.length} track and trace records`);

    // Seed audit logs
    const auditLogRecords = await db.insert(auditLogs).values([
      {
        userId: 3,
        entityType: 'compliance_integration',
        entityId: integrations[0].id.toString(),
        action: 'CREATE',
        changes: {
          provider: 'metrc',
          facilityLicense: 'CA-LIC-001234',
          isActive: true
        },
        metadata: {
          ip_address: '192.168.1.100',
          user_agent: 'Cannabis Management System v1.0'
        },
        createdAt: new Date('2025-06-15T10:00:00Z')
      },
      {
        userId: 3,
        entityType: 'track_and_trace',
        entityId: trackAndTraceRecords[0].id.toString(),
        action: 'SYNC',
        changes: {
          tagNumber: 'PLANT001',
          status: 'vegetative',
          weight: 150.5
        },
        metadata: {
          integration_id: integrations[0].id,
          sync_batch: 'metrc_sync_20250702_080000'
        },
        createdAt: new Date('2025-07-02T08:00:00Z')
      },
      {
        userId: 3,
        entityType: 'compliance_integration',
        entityId: integrations[2].id.toString(),
        action: 'UPDATE',
        changes: {
          syncStatus: 'error',
          syncError: 'Authentication failed - API key may be invalid'
        },
        metadata: {
          error_code: 'AUTH_FAILED',
          retry_count: 3
        },
        createdAt: new Date('2025-07-01T18:00:00Z')
      }
    ]).returning();

    console.log(`✅ Created ${auditLogRecords.length} audit log entries`);

    // Seed discrepancy reports
    const discrepancyReportRecords = await db.insert(discrepancyReports).values([
      {
        userId: 3,
        reportType: 'missing_tags',
        severity: 'high',
        title: '3 Records Missing Tag Numbers',
        description: 'Found 3 track and trace records without proper tag numbers in the Canix integration',
        internalData: { 
          missingTagRecords: [trackAndTraceRecords[4].id],
          integration_id: integrations[2].id
        },
        externalData: {
          canix_response: {
            status: 'partial_sync',
            missing_tags: ['CX001235', 'CX001236']
          }
        },
        suggestedActions: [
          'Review internal tracking records',
          'Contact Canix support for missing tag assignments',
          'Update missing tag numbers manually',
          'Re-sync with corrected data'
        ],
        status: 'open',
        createdAt: new Date('2025-07-01T18:30:00Z'),
        updatedAt: new Date('2025-07-01T18:30:00Z')
      },
      {
        userId: 3,
        reportType: 'sync_failure',
        severity: 'medium',
        title: 'Canix API Authentication Failure',
        description: 'Multiple compliance sync operations have failed due to authentication issues with Canix API',
        internalData: { 
          failedSyncs: [3, 4, 5],
          integration_id: integrations[2].id,
          error_count: 5
        },
        externalData: {
          last_error: {
            status_code: 401,
            message: 'Invalid API credentials',
            timestamp: '2025-07-01T18:00:00Z'
          }
        },
        suggestedActions: [
          'Verify API key and secret are correct',
          'Check API key expiration date',
          'Contact Canix support for credential verification',
          'Retry sync after credential update'
        ],
        status: 'in_progress',
        createdAt: new Date('2025-07-01T19:00:00Z'),
        updatedAt: new Date('2025-07-02T09:00:00Z')
      },
      {
        userId: 3,
        reportType: 'weight_discrepancy',
        severity: 'low',
        title: 'Minor Weight Differences in Metrc Sync',
        description: 'Small weight discrepancies detected between internal records and Metrc data',
        internalData: { 
          affected_records: [trackAndTraceRecords[0].id, trackAndTraceRecords[1].id],
          weight_differences: [
            { tag: 'PLANT001', internal: 150.5, external: 150.2, diff: 0.3 },
            { tag: 'PLANT002', internal: 280.3, external: 280.1, diff: 0.2 }
          ]
        },
        externalData: {
          metrc_last_sync: '2025-07-02T08:00:00Z',
          tolerance_threshold: 0.5
        },
        suggestedActions: [
          'Review weighing procedures for accuracy',
          'Calibrate scales if necessary',
          'Update internal records to match Metrc',
          'Investigate timing of weight measurements'
        ],
        status: 'resolved',
        createdAt: new Date('2025-07-02T08:15:00Z'),
        updatedAt: new Date('2025-07-02T09:30:00Z')
      }
    ]).returning();

    console.log(`✅ Created ${discrepancyReportRecords.length} discrepancy reports`);

    // Seed compliance sync history
    const syncHistoryRecords = await db.insert(complianceSyncHistory).values([
      {
        userId: 3,
        integrationId: integrations[0].id,
        syncType: 'full',
        direction: 'pull',
        startedAt: new Date('2025-07-02T08:00:00Z'),
        completedAt: new Date('2025-07-02T08:02:30Z'),
        status: 'completed',
        recordsProcessed: 25,
        recordsSuccessful: 25,
        recordsFailed: 0,
        errorLog: [],
        summary: {
          plants: 15,
          packages: 8,
          transfers: 2
        },
        createdAt: new Date('2025-07-02T08:00:00Z')
      },
      {
        userId: 3,
        integrationId: integrations[1].id,
        syncType: 'incremental',
        direction: 'pull',
        startedAt: new Date('2025-07-02T07:30:00Z'),
        completedAt: new Date('2025-07-02T07:31:15Z'),
        status: 'completed',
        recordsProcessed: 12,
        recordsSuccessful: 12,
        recordsFailed: 0,
        errorLog: [],
        summary: {
          inventory: 10,
          transfers: 2
        },
        createdAt: new Date('2025-07-02T07:30:00Z')
      },
      {
        userId: 3,
        integrationId: integrations[2].id,
        syncType: 'full',
        direction: 'pull',
        startedAt: new Date('2025-07-01T18:00:00Z'),
        completedAt: new Date('2025-07-01T18:01:45Z'),
        status: 'failed',
        recordsProcessed: 0,
        recordsSuccessful: 0,
        recordsFailed: 0,
        errorLog: [
          {
            timestamp: '2025-07-01T18:00:30Z',
            error: 'Authentication failed - Invalid API key',
            code: 'AUTH_FAILED'
          }
        ],
        summary: {
          assets: 0
        },
        createdAt: new Date('2025-07-01T18:00:00Z')
      },
      {
        userId: 3,
        integrationId: integrations[0].id,
        syncType: 'incremental',
        direction: 'pull',
        startedAt: new Date('2025-07-01T20:00:00Z'),
        completedAt: new Date('2025-07-01T20:01:20Z'),
        status: 'completed',
        recordsProcessed: 8,
        recordsSuccessful: 7,
        recordsFailed: 1,
        errorLog: [
          {
            timestamp: '2025-07-01T20:00:45Z',
            error: 'Invalid tag number format for PLANT999',
            code: 'INVALID_TAG'
          }
        ],
        summary: {
          plants: 5,
          packages: 3
        },
        createdAt: new Date('2025-07-01T20:00:00Z')
      },
      {
        userId: 3,
        integrationId: integrations[1].id,
        syncType: 'full',
        direction: 'pull',
        startedAt: new Date('2025-07-01T15:00:00Z'),
        completedAt: new Date('2025-07-01T15:03:10Z'),
        status: 'completed',
        recordsProcessed: 35,
        recordsSuccessful: 35,
        recordsFailed: 0,
        errorLog: [],
        summary: {
          inventory: 28,
          transfers: 7
        },
        createdAt: new Date('2025-07-01T15:00:00Z')
      }
    ]).returning();

    console.log(`✅ Created ${syncHistoryRecords.length} sync history records`);

    console.log(`🎉 Compliance integration data seeding completed successfully!`);
    console.log(`
📊 Summary:
- ${integrations.length} compliance integrations (Metrc, BioTrack, Canix)
- ${trackAndTraceRecords.length} track and trace records
- ${auditLogRecords.length} audit log entries
- ${discrepancyReportRecords.length} discrepancy reports
- ${syncHistoryRecords.length} sync history records

🔗 Integrations Created:
- Metrc (CA-LIC-001234) - Active ✅
- BioTrack (WA-LIC-005678) - Active ✅  
- Canix (CO-LIC-009876) - Error ❌

📈 Sample Data Includes:
- Real-time track and trace data from multiple providers
- Audit trail for all compliance activities
- Automated discrepancy detection and reporting
- Comprehensive sync history with success/failure tracking
- Demo data showing various compliance scenarios
    `);

  } catch (error) {
    console.error("❌ Error seeding compliance data:", error);
    throw error;
  }
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedComplianceData()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { seedComplianceData };