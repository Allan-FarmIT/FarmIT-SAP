import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { setupAuth } from "./auth";
import testVegetationRoutes from "./routes/test-vegetation";
import vegetationRoutes from "./routes/vegetation";
import advisoryRoutes from "./routes/advisory";
import uploadRoutes from "./routes/upload";
import textToSpeechRoutes from "./routes/text-to-speech";
import directTestRoutes from "./routes/direct-test";
import soilAnalysisRoutes from "./routes/soil-analysis";
import productRoutes from "./routes/products";
import pestAnalysisRoutes from "./routes/pest-analysis";
import userRoutes from "./routes/fixed-users";
import publicUsersRouter from "./routes/public-users";
import placesRoutes from "./routes/places";
import dbSwitcherRoutes from "./routes/db-switcher";
import { socialPostsRouter } from "./routes/social-posts";
import statsRoutes from "./routes/stats";
import loginTestRouter from "./routes/login-test";
import farmBoundariesRouter from "./routes/farm-boundaries";
import produceListingsRouter from "./routes/produce-listings";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);
  
  // Basic health check endpoint
  app.get('/api/health', (req, res) => {
    return res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  });

  // Register API routes with proper prefixes
  app.use('/api/vegetation', vegetationRoutes);
  app.use('/api/test-vegetation', testVegetationRoutes);
  app.use('/api/advisory', advisoryRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/text-to-speech', textToSpeechRoutes);
  app.use('/api/direct-test', directTestRoutes);
  app.use('/api/soil-analysis', soilAnalysisRoutes);
  app.use('/api/agrovet-products', productRoutes);
  app.use('/api/pest-analysis', pestAnalysisRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/public-users', publicUsersRouter);
  app.use('/api/places', placesRoutes);
  app.use('/api/social-posts', socialPostsRouter);
  app.use('/api/db-switcher', dbSwitcherRoutes);
  // Use proper route prefix for stats endpoints to ensure correct path matching
  app.use('/api/stats', statsRoutes);
  // Add login test route for testing different user accounts
  app.use('/api/login-test', loginTestRouter);
  // Add farm boundaries API endpoint
  app.use('/api/farm-boundaries', farmBoundariesRouter);
  // Add produce listings API endpoint for Mkulima Plus
  app.use('/api/produce-listings', produceListingsRouter);

  // Create HTTP server
  const httpServer = createServer(app);
  return httpServer;
}