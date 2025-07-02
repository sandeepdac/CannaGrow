import { Router } from "express";
import { accountService } from "./account-service";
import { insertAccountSchema, insertUserSchema, insertInvitationSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";

const router = Router();

// Account Management Routes

// Create new account (registration)
router.post("/accounts", async (req, res) => {
  try {
    const data = z.object({
      name: z.string().min(1),
      slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
      subscriptionTier: z.enum(["free", "pro", "enterprise"]).default("free"),
      billingEmail: z.string().email(),
      adminUser: z.object({
        username: z.string().min(1),
        password: z.string().min(6),
        email: z.string().email(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
      }),
    }).parse(req.body);

    // Hash password
    const hashedPassword = await bcrypt.hash(data.adminUser.password, 10);
    
    const result = await accountService.createAccount({
      ...data,
      adminUser: {
        ...data.adminUser,
        password: hashedPassword,
      },
    });

    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get account by ID  
router.get("/accounts/:id(\\d+)", async (req, res) => {
  try {
    const accountId = parseInt(req.params.id);
    const account = await accountService.getAccountById(accountId);
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }
    res.json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get account by slug
router.get("/accounts/:slug", async (req, res) => {
  try {
    const account = await accountService.getAccountBySlug(req.params.slug);
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }
    res.json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User Management Routes

// Create user in account
router.post("/accounts/:accountId/users", async (req, res) => {
  try {
    const accountId = parseInt(req.params.accountId);
    
    const userData = z.object({
      username: z.string().min(1),
      password: z.string().min(6),
      email: z.string().email(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      role: z.string(),
      permissions: z.array(z.string()).optional(),
    }).parse(req.body);

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const user = await accountService.createUser(accountId, {
      ...userData,
      password: hashedPassword,
    });

    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get users in account
router.get("/accounts/:accountId/users", async (req, res) => {
  try {
    const accountId = parseInt(req.params.accountId);
    const users = await accountService.getUsersByAccount(accountId);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Invitation Management Routes

// Send invitation
router.post("/accounts/:accountId/invitations", async (req, res) => {
  try {
    const accountId = parseInt(req.params.accountId);
    
    const invitationData = z.object({
      email: z.string().email(),
      role: z.string(),
      permissions: z.array(z.string()).optional(),
      invitedBy: z.number(),
    }).parse(req.body);

    const invitation = await accountService.createInvitation({
      accountId,
      ...invitationData,
    });

    res.json(invitation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Accept invitation
router.post("/invitations/:token/accept", async (req, res) => {
  try {
    const userData = z.object({
      username: z.string().min(1),
      password: z.string().min(6),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
    }).parse(req.body);

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const user = await accountService.acceptInvitation(req.params.token, {
      ...userData,
      password: hashedPassword,
    });

    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Subscription Management Routes

// Update subscription
router.put("/accounts/:accountId/subscription", async (req, res) => {
  try {
    const accountId = parseInt(req.params.accountId);
    
    const { tier } = z.object({
      tier: z.enum(["free", "pro", "enterprise"]),
    }).parse(req.body);

    const account = await accountService.updateSubscription(accountId, tier);
    res.json(account);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Activity Logs

// Get activity logs for account
router.get("/accounts/:accountId/activity", async (req, res) => {
  try {
    const accountId = parseInt(req.params.accountId);
    const limit = parseInt(req.query.limit as string) || 50;
    
    const activities = await accountService.getActivityLogs(accountId, limit);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Permission Checking Middleware

// Middleware to check account access
export const requireAccountAccess = async (req: any, res: any, next: any) => {
  try {
    const userId = req.user?.id;
    const accountId = parseInt(req.params.accountId || req.body.accountId);
    
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const hasAccess = await accountService.checkAccountAccess(userId, accountId);
    if (!hasAccess) {
      return res.status(403).json({ error: "Access denied to this account" });
    }

    req.accountId = accountId;
    next();
  } catch (error) {
    res.status(500).json({ error: "Access check failed" });
  }
};

// Middleware to check specific permission
export const requirePermission = (permission: string) => {
  return async (req: any, res: any, next: any) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const hasPermission = await accountService.hasPermission(userId, permission);
      if (!hasPermission) {
        return res.status(403).json({ error: `Permission denied: ${permission}` });
      }

      next();
    } catch (error) {
      res.status(500).json({ error: "Permission check failed" });
    }
  };
};

export default router;