import { db } from "../server/db";
import { accounts, users, grows } from "@shared/schema";
import { eq } from "drizzle-orm";

async function migrateToMultiTenant() {
  console.log("Starting multi-tenant migration...");
  
  try {
    // Step 1: Check if accounts table exists and create default account
    console.log("Creating default account...");
    const [defaultAccount] = await db.insert(accounts).values({
      name: "Default Account",
      slug: "default",
      subscriptionTier: "pro",
      subscriptionStatus: "active",
      maxUsers: 10,
      maxRooms: 10,
      maxPlants: 1000,
      billingEmail: "admin@growanalytics.com",
      isActive: true,
    }).returning();

    console.log(`Created default account with ID: ${defaultAccount.id}`);

    // Step 2: Create a super admin user for the default account
    console.log("Creating super admin user...");
    await db.insert(users).values({
      accountId: defaultAccount.id,
      username: "admin",
      password: "$2b$10$K8HFf.dF8f8Tn.KZK6n6.O1Qx8VT7D8M.7w5Qz2XzKf3F8g9NjQ2",
      email: "admin@growanalytics.com",
      firstName: "Admin",
      lastName: "User",
      role: "super_admin",
      permissions: ["*"],
      isActive: true,
    });

    console.log("Multi-tenant migration completed successfully!");
    console.log("Default login: admin / admin");

  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateToMultiTenant()
    .then(() => {
      console.log("Migration completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Migration failed:", error);
      process.exit(1);
    });
}

export { migrateToMultiTenant };