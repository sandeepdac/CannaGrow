import bcrypt from "bcrypt";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";
import nodemailer from "nodemailer";
import { db } from "./db";
import { users, oauthAccounts, verificationTokens, accounts } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import type { InsertUser, InsertOauthAccount, InsertVerificationToken } from "@shared/schema";

export interface SignupData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  accountName?: string; // For creating new account
  accountSlug?: string; // For creating new account
  accountId?: number; // For joining existing account via invitation
}

export interface OAuthProfile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  provider: 'google' | 'github' | 'microsoft';
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  profileImageUrl?: string;
}

export class AuthService {
  private emailTransporter: nodemailer.Transporter;

  constructor() {
    // Configure email transporter (you'll need to add email credentials)
    this.emailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async signupWithEmail(signupData: SignupData) {
    try {
      // Check if user already exists
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, signupData.email))
        .limit(1);

      if (existingUser.length > 0) {
        throw new Error("User with this email already exists");
      }

      // Check if username is taken
      const existingUsername = await db
        .select()
        .from(users)
        .where(eq(users.username, signupData.username))
        .limit(1);

      if (existingUsername.length > 0) {
        throw new Error("Username is already taken");
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(signupData.password, 12);

      // Handle account creation or joining
      let accountId = signupData.accountId;
      
      if (!accountId) {
        // Create new account
        const accountName = signupData.accountName || `${signupData.firstName}'s Cultivation`;
        const accountSlug = signupData.accountSlug || this.generateSlug(accountName);
        
        const [account] = await db
          .insert(accounts)
          .values({
            name: accountName,
            slug: accountSlug,
            subscriptionTier: "free",
            subscriptionStatus: "trial",
            maxUsers: 2,
            maxRooms: 2,
            maxPlants: 100,
            billingEmail: signupData.email,
            isActive: true,
          })
          .returning();

        accountId = account.id;
      }

      // Create user
      const userData: InsertUser = {
        accountId: accountId!,
        username: signupData.username,
        password: hashedPassword,
        email: signupData.email,
        firstName: signupData.firstName,
        lastName: signupData.lastName,
        role: signupData.accountId ? "user" : "account_admin", // Admin if creating account, user if joining
        permissions: signupData.accountId ? [] : ["*"], // Full permissions if account admin
        isActive: true,
        isEmailVerified: false,
      };

      const [user] = await db.insert(users).values([userData]).returning();

      // Generate email verification token
      const verificationToken = this.generateToken();
      await this.createVerificationToken(user.id, verificationToken, "email_verification");

      // Send verification email
      await this.sendVerificationEmail(user.email, user.firstName || "User", verificationToken);

      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          accountId: user.accountId,
          isEmailVerified: user.isEmailVerified,
        },
        message: "Account created successfully. Please check your email to verify your account.",
      };
    } catch (error) {
      console.error("Signup error:", error);
      throw error;
    }
  }

  async signupWithOAuth(profile: OAuthProfile, accountId?: number) {
    try {
      // Check if user already exists
      let existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, profile.email))
        .limit(1);

      if (existingUser.length > 0) {
        // User exists, link OAuth account
        const user = existingUser[0];
        await this.linkOAuthAccount(user.id, profile);
        return {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            accountId: user.accountId,
            isEmailVerified: user.isEmailVerified,
          },
          message: "OAuth account linked successfully",
        };
      }

      // Create new account if needed
      if (!accountId) {
        const accountName = `${profile.firstName || profile.username}'s Cultivation`;
        const accountSlug = this.generateSlug(accountName);
        
        const [account] = await db
          .insert(accounts)
          .values({
            name: accountName,
            slug: accountSlug,
            subscriptionTier: "free",
            subscriptionStatus: "trial",
            maxUsers: 2,
            maxRooms: 2,
            maxPlants: 100,
            billingEmail: profile.email,
            isActive: true,
          })
          .returning();

        accountId = account.id;
      }

      // Generate unique username if not provided
      const username = profile.username || await this.generateUniqueUsername(profile.email);

      // Create user (no password for OAuth-only users)
      const userData: InsertUser = {
        accountId: accountId!,
        username,
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        role: "account_admin", // First user is admin
        permissions: ["*"],
        isActive: true,
        isEmailVerified: true, // OAuth emails are pre-verified
        oauthProvider: profile.provider,
        oauthId: profile.id,
        profileImageUrl: profile.profileImageUrl,
      };

      const [user] = await db.insert(users).values([userData]).returning();

      // Create OAuth account link
      await this.linkOAuthAccount(user.id, profile);

      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          accountId: user.accountId,
          isEmailVerified: user.isEmailVerified,
        },
        message: "Account created successfully with OAuth",
      };
    } catch (error) {
      console.error("OAuth signup error:", error);
      throw error;
    }
  }

  async linkOAuthAccount(userId: number, profile: OAuthProfile) {
    const oauthData: InsertOauthAccount = {
      userId,
      provider: profile.provider,
      providerAccountId: profile.id,
      accessToken: profile.accessToken,
      refreshToken: profile.refreshToken,
      expiresAt: profile.expiresAt,
      tokenType: "Bearer",
    };

    return await db.insert(oauthAccounts).values(oauthData).returning();
  }

  async verifyEmail(token: string) {
    try {
      const verificationRecord = await db
        .select()
        .from(verificationTokens)
        .where(
          and(
            eq(verificationTokens.token, token),
            eq(verificationTokens.type, "email_verification")
          )
        )
        .limit(1);

      if (verificationRecord.length === 0) {
        throw new Error("Invalid verification token");
      }

      const record = verificationRecord[0];

      if (record.expiresAt < new Date()) {
        throw new Error("Verification token has expired");
      }

      if (record.usedAt) {
        throw new Error("Verification token has already been used");
      }

      // Mark token as used
      await db
        .update(verificationTokens)
        .set({ usedAt: new Date() })
        .where(eq(verificationTokens.id, record.id));

      // Update user as verified
      await db
        .update(users)
        .set({ isEmailVerified: true })
        .where(eq(users.id, record.userId));

      return { message: "Email verified successfully" };
    } catch (error) {
      console.error("Email verification error:", error);
      throw error;
    }
  }

  async initiatePasswordReset(email: string) {
    try {
      const user = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (user.length === 0) {
        // Don't reveal if user exists
        return { message: "If an account with that email exists, a password reset link has been sent." };
      }

      const resetToken = this.generateToken();
      await this.createVerificationToken(user[0].id, resetToken, "password_reset");

      await this.sendPasswordResetEmail(email, user[0].firstName || "User", resetToken);

      return { message: "If an account with that email exists, a password reset link has been sent." };
    } catch (error) {
      console.error("Password reset initiation error:", error);
      throw error;
    }
  }

  async resetPassword(token: string, newPassword: string) {
    try {
      const verificationRecord = await db
        .select()
        .from(verificationTokens)
        .where(
          and(
            eq(verificationTokens.token, token),
            eq(verificationTokens.type, "password_reset")
          )
        )
        .limit(1);

      if (verificationRecord.length === 0) {
        throw new Error("Invalid reset token");
      }

      const record = verificationRecord[0];

      if (record.expiresAt < new Date()) {
        throw new Error("Reset token has expired");
      }

      if (record.usedAt) {
        throw new Error("Reset token has already been used");
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 12);

      // Mark token as used
      await db
        .update(verificationTokens)
        .set({ usedAt: new Date() })
        .where(eq(verificationTokens.id, record.id));

      // Update user password
      await db
        .update(users)
        .set({ password: hashedPassword })
        .where(eq(users.id, record.userId));

      return { message: "Password reset successfully" };
    } catch (error) {
      console.error("Password reset error:", error);
      throw error;
    }
  }

  private async createVerificationToken(userId: number, token: string, type: string) {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hour expiry

    const tokenData: InsertVerificationToken = {
      userId,
      token,
      type,
      expiresAt,
    };

    return await db.insert(verificationTokens).values(tokenData).returning();
  }

  private generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50) + '-' + Math.random().toString(36).substring(2, 8);
  }

  private async generateUniqueUsername(email: string): Promise<string> {
    const baseUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    let username = baseUsername;
    let counter = 1;

    while (true) {
      const existing = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);

      if (existing.length === 0) {
        return username;
      }

      username = `${baseUsername}${counter}`;
      counter++;
    }
  }

  private async sendVerificationEmail(email: string, name: string, token: string) {
    const verificationUrl = `${process.env.BASE_URL || 'http://localhost:5000'}/verify-email?token=${token}`;

    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@growanalytics.com',
      to: email,
      subject: 'Verify your email address - Cannabis Cultivation Analytics',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #10b981;">Welcome to Cannabis Cultivation Analytics!</h2>
          <p>Hi ${name},</p>
          <p>Thank you for signing up! Please verify your email address by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #6b7280;">${verificationUrl}</p>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't create an account with us, please ignore this email.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="font-size: 12px; color: #6b7280;">
            Cannabis Cultivation Analytics Platform<br>
            Advanced cultivation management and business intelligence
          </p>
        </div>
      `,
    };

    await this.emailTransporter.sendMail(mailOptions);
  }

  private async sendPasswordResetEmail(email: string, name: string, token: string) {
    const resetUrl = `${process.env.BASE_URL || 'http://localhost:5000'}/reset-password?token=${token}`;

    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@growanalytics.com',
      to: email,
      subject: 'Reset your password - Cannabis Cultivation Analytics',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #10b981;">Password Reset Request</h2>
          <p>Hi ${name},</p>
          <p>We received a request to reset your password. Click the button below to choose a new password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #6b7280;">${resetUrl}</p>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't request a password reset, please ignore this email.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="font-size: 12px; color: #6b7280;">
            Cannabis Cultivation Analytics Platform<br>
            Advanced cultivation management and business intelligence
          </p>
        </div>
      `,
    };

    await this.emailTransporter.sendMail(mailOptions);
  }
}

export const authService = new AuthService();