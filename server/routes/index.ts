
import express from "express";
import { createServer } from "http";
import { setupSession } from "./middlewareRoutes";
import { authRoutes } from "./authRoutes";
import { habitRoutes } from "./habitRoutes";
import { aiRoutes } from "./aiRoutes";
import { mlPredictionRoutes } from "./mlPredictionRoutes";
import { emailRoutes } from "./emailRoutes";
import { adminRoutes } from "./adminRoutes";
import { analyticsRoutes } from "./analyticsRoutes";
import { guestRoutes } from "./guestRoutes";
import { healthRoutes } from "./healthRoutes";
import { env } from "../env";

export async function registerRoutes(app: express.Application) {
  setupSession(app);

  // Mount all route modules
  app.use('/api', authRoutes());
  app.use('/api/habits', habitRoutes());
  app.use('/api/ai', aiRoutes());
  app.use('/api/ml', mlPredictionRoutes());
  app.use('/api/email', emailRoutes());
  app.use('/api/guest', guestRoutes());
  app.use('/api/admin', adminRoutes());
  app.use('/api/analytics', analyticsRoutes());
  app.use('/api', healthRoutes());

  // Global error handler - fix unused parameters
  app.use((err: any, _req: any, res: any, _next: any) => {
    console.error('API Error:', err);
    res.status(500).json({
      success: false,
      error: {
        message: 'Internal server error',
        details: env.nodeEnv === 'development' ? err.message : undefined
      }
    });
  });

  return createServer(app);
}