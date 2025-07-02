import { db } from "./db";
import { accounts, users, invitations, subscriptionPlans, activityLogs } from "@shared/schema";
import { eq, and, sql, desc, count } from "drizzle-orm";
import { z } from "zod";
import crypto from "crypto";

// Account Management Service for Multi-Tenant SaaS
export class AccountService {
  
  // Account CRUD Operations
  async createAccount(data: {
    name: string;
    slug: string;
    subscriptionTier: "free" | "pro" | "enterprise";
    billingEmail: string;
    adminUser: {
      username: string;
      password: string;
      email: string;
      firstName?: string;
      lastName?: string;
    };
  }) {
    try {
      // Check if slug is unique
      const existingAccount = await this.getAccountBySlug(data.slug);
      if (existingAccount) {
        throw new Error("Account slug already exists");
      }

      // Set subscription limits based on tier
      const limits = this.getSubscriptionLimits(data.subscriptionTier);

      // Create account
      const [account] = await db.insert(accounts).values({
        name: data.name,
        slug: data.slug,
        subscriptionTier: data.subscriptionTier,
        subscriptionStatus: "active",
        maxUsers: limits.maxUsers,
        maxRooms: limits.maxRooms,
        maxPlants: limits.maxPlants,
        billingEmail: data.billingEmail,
        trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 day trial
        isActive: true,
      }).returning();

      // Create admin user for the account
      const [adminUser] = await db.insert(users).values({
        accountId: account.id,
        username: data.adminUser.username,
        password: data.adminUser.password,
        email: data.adminUser.email,
        firstName: data.adminUser.firstName,
        lastName: data.adminUser.lastName,
        role: "account_admin",
        permissions: ["*"], // Full permissions for account admin
        isActive: true,
      }).returning();

      // Log account creation
      await this.logActivity({
        accountId: account.id,
        userId: adminUser.id,
        action: "account_created",
        entityType: "account",
        entityId: account.id,
        metadata: { subscriptionTier: data.subscriptionTier },
      });

      return { account, adminUser };
    } catch (error) {
      throw new Error(`Failed to create account: ${error.message}`);
    }
  }

  async getAccountBySlug(slug: string) {
    try {
      const [account] = await db.select().from(accounts).where(eq(accounts.slug, slug));
      return account || null;
    } catch (error) {
      throw new Error(`Failed to get account: ${error.message}`);
    }
  }

  async getAccountById(id: number) {
    try {
      const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
      return account || null;
    } catch (error) {
      throw new Error(`Failed to get account: ${error.message}`);
    }
  }

  // User Management within Account
  async createUser(accountId: number, userData: {
    username: string;
    password: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    permissions?: string[];
  }) {
    try {
      // Check account limits
      const account = await this.getAccountById(accountId);
      if (!account) throw new Error("Account not found");

      const userCount = await this.getUserCount(accountId);
      if (userCount >= account.maxUsers) {
        throw new Error("Account has reached maximum user limit");
      }

      const [user] = await db.insert(users).values({
        accountId,
        ...userData,
        permissions: userData.permissions || [],
        isActive: true,
      }).returning();

      await this.logActivity({
        accountId,
        userId: user.id,
        action: "user_created",
        entityType: "user",
        entityId: user.id,
        metadata: { role: userData.role },
      });

      return user;
    } catch (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  async getUsersByAccount(accountId: number) {
    try {
      return await db.select().from(users).where(eq(users.accountId, accountId));
    } catch (error) {
      throw new Error(`Failed to get users: ${error.message}`);
    }
  }

  async getUserCount(accountId: number): Promise<number> {
    try {
      const [result] = await db.select({ count: count() }).from(users).where(eq(users.accountId, accountId));
      return result.count;
    } catch (error) {
      throw new Error(`Failed to get user count: ${error.message}`);
    }
  }

  // Invitation System
  async createInvitation(data: {
    accountId: number;
    email: string;
    role: string;
    permissions?: string[];
    invitedBy: number;
  }) {
    try {
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      const [invitation] = await db.insert(invitations).values({
        accountId: data.accountId,
        email: data.email,
        role: data.role,
        permissions: data.permissions || [],
        invitedBy: data.invitedBy,
        token,
        expiresAt,
      }).returning();

      await this.logActivity({
        accountId: data.accountId,
        userId: data.invitedBy,
        action: "invitation_sent",
        entityType: "invitation",
        entityId: invitation.id,
        metadata: { email: data.email, role: data.role },
      });

      return invitation;
    } catch (error) {
      throw new Error(`Failed to create invitation: ${error.message}`);
    }
  }

  async acceptInvitation(token: string, userData: {
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) {
    try {
      // Find valid invitation
      const [invitation] = await db.select()
        .from(invitations)
        .where(and(
          eq(invitations.token, token),
          sql`${invitations.expiresAt} > NOW()`,
          sql`${invitations.acceptedAt} IS NULL`
        ));

      if (!invitation) {
        throw new Error("Invalid or expired invitation");
      }

      // Create user account
      const [user] = await db.insert(users).values({
        accountId: invitation.accountId,
        username: userData.username,
        password: userData.password,
        email: invitation.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: invitation.role,
        permissions: invitation.permissions,
        isActive: true,
      }).returning();

      // Mark invitation as accepted
      await db.update(invitations)
        .set({ acceptedAt: new Date() })
        .where(eq(invitations.id, invitation.id));

      await this.logActivity({
        accountId: invitation.accountId,
        userId: user.id,
        action: "invitation_accepted",
        entityType: "user",
        entityId: user.id,
        metadata: { invitationId: invitation.id },
      });

      return user;
    } catch (error) {
      throw new Error(`Failed to accept invitation: ${error.message}`);
    }
  }

  // Subscription Management
  async updateSubscription(accountId: number, tier: "free" | "pro" | "enterprise") {
    try {
      const limits = this.getSubscriptionLimits(tier);
      
      const [account] = await db.update(accounts)
        .set({
          subscriptionTier: tier,
          maxUsers: limits.maxUsers,
          maxRooms: limits.maxRooms,
          maxPlants: limits.maxPlants,
          updatedAt: new Date(),
        })
        .where(eq(accounts.id, accountId))
        .returning();

      return account;
    } catch (error) {
      throw new Error(`Failed to update subscription: ${error.message}`);
    }
  }

  private getSubscriptionLimits(tier: "free" | "pro" | "enterprise") {
    switch (tier) {
      case "free":
        return { maxUsers: 1, maxRooms: 2, maxPlants: 100 };
      case "pro":
        return { maxUsers: 5, maxRooms: 10, maxPlants: 1000 };
      case "enterprise":
        return { maxUsers: 999, maxRooms: 999, maxPlants: 99999 };
      default:
        throw new Error("Invalid subscription tier");
    }
  }

  // Activity Logging
  async logActivity(data: {
    accountId: number;
    userId: number;
    action: string;
    entityType?: string;
    entityId?: number;
    metadata?: any;
    ipAddress?: string;
    userAgent?: string;
  }) {
    try {
      await db.insert(activityLogs).values(data);
    } catch (error) {
      console.error("Failed to log activity:", error);
      // Don't throw error to avoid breaking main operations
    }
  }

  async getActivityLogs(accountId: number, limit = 50) {
    try {
      return await db.select()
        .from(activityLogs)
        .where(eq(activityLogs.accountId, accountId))
        .orderBy(desc(activityLogs.createdAt))
        .limit(limit);
    } catch (error) {
      throw new Error(`Failed to get activity logs: ${error.message}`);
    }
  }

  // Permission Checking
  async checkAccountAccess(userId: number, accountId: number): Promise<boolean> {
    try {
      const [user] = await db.select()
        .from(users)
        .where(and(eq(users.id, userId), eq(users.accountId, accountId), eq(users.isActive, true)));
      
      return !!user;
    } catch (error) {
      return false;
    }
  }

  async hasPermission(userId: number, permission: string): Promise<boolean> {
    try {
      const [user] = await db.select()
        .from(users)
        .where(eq(users.id, userId));

      if (!user || !user.isActive) return false;
      
      // Super admin has all permissions
      if (user.role === "super_admin") return true;
      
      // Check if user has wildcard permission
      if (user.permissions.includes("*")) return true;
      
      // Check specific permission
      return user.permissions.includes(permission);
    } catch (error) {
      return false;
    }
  }
}

export const accountService = new AccountService();