import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";
import { Strategy as MicrosoftStrategy } from "passport-microsoft";
import { authService, type OAuthProfile } from "./auth-service";
import type { Express } from "express";

export function configureOAuth(app: Express) {
  // Initialize Passport
  app.use(passport.initialize());
  app.use(passport.session());

  // Serialize/deserialize user
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      // We'll implement user fetching later
      done(null, { id });
    } catch (error) {
      done(error, null);
    }
  });

  // Google OAuth Strategy
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: "/api/auth/google/callback",
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const oauthProfile: OAuthProfile = {
              id: profile.id,
              email: profile.emails?.[0]?.value || "",
              firstName: profile.name?.givenName,
              lastName: profile.name?.familyName,
              username: profile.username || profile.emails?.[0]?.value.split("@")[0],
              provider: "google",
              accessToken,
              refreshToken,
              profileImageUrl: profile.photos?.[0]?.value,
            };

            const result = await authService.signupWithOAuth(oauthProfile);
            done(null, result.user);
          } catch (error) {
            done(error, null);
          }
        }
      )
    );
  }

  // GitHub OAuth Strategy
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    passport.use(
      new GitHubStrategy(
        {
          clientID: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
          callbackURL: "/api/auth/github/callback",
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const oauthProfile: OAuthProfile = {
              id: profile.id,
              email: profile.emails?.[0]?.value || "",
              firstName: profile.name?.givenName || profile.displayName?.split(" ")[0],
              lastName: profile.name?.familyName || profile.displayName?.split(" ")[1],
              username: profile.username,
              provider: "github",
              accessToken,
              refreshToken,
              profileImageUrl: profile.photos?.[0]?.value,
            };

            const result = await authService.signupWithOAuth(oauthProfile);
            done(null, result.user);
          } catch (error) {
            done(error, null);
          }
        }
      )
    );
  }

  // Microsoft OAuth Strategy
  if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
    passport.use(
      new MicrosoftStrategy(
        {
          clientID: process.env.MICROSOFT_CLIENT_ID,
          clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
          callbackURL: "/api/auth/microsoft/callback",
          scope: ["user.read"],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const oauthProfile: OAuthProfile = {
              id: profile.id,
              email: profile.emails?.[0]?.value || "",
              firstName: profile.name?.givenName,
              lastName: profile.name?.familyName,
              username: profile.emails?.[0]?.value.split("@")[0],
              provider: "microsoft",
              accessToken,
              refreshToken,
              profileImageUrl: profile.photos?.[0]?.value,
            };

            const result = await authService.signupWithOAuth(oauthProfile);
            done(null, result.user);
          } catch (error) {
            done(error, null);
          }
        }
      )
    );
  }

  // OAuth Routes
  
  // Google OAuth routes
  app.get(
    "/api/auth/google",
    passport.authenticate("google", { scope: ["profile", "email"] })
  );

  app.get(
    "/api/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/login?error=oauth_failed" }),
    (req, res) => {
      // Store user in session
      if (req.user) {
        (req.session as any).userId = (req.user as any).id;
        (req.session as any).accountId = (req.user as any).accountId;
      }
      res.redirect("/dashboard?oauth_success=true");
    }
  );

  // GitHub OAuth routes
  app.get(
    "/api/auth/github",
    passport.authenticate("github", { scope: ["user:email"] })
  );

  app.get(
    "/api/auth/github/callback",
    passport.authenticate("github", { failureRedirect: "/login?error=oauth_failed" }),
    (req, res) => {
      // Store user in session
      if (req.user) {
        (req.session as any).userId = (req.user as any).id;
        (req.session as any).accountId = (req.user as any).accountId;
      }
      res.redirect("/dashboard?oauth_success=true");
    }
  );

  // Microsoft OAuth routes
  app.get(
    "/api/auth/microsoft",
    passport.authenticate("microsoft", { scope: ["user.read"] })
  );

  app.get(
    "/api/auth/microsoft/callback",
    passport.authenticate("microsoft", { failureRedirect: "/login?error=oauth_failed" }),
    (req, res) => {
      // Store user in session
      if (req.user) {
        (req.session as any).userId = (req.user as any).id;
        (req.session as any).accountId = (req.user as any).accountId;
      }
      res.redirect("/dashboard?oauth_success=true");
    }
  );
}