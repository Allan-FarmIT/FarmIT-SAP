import express from "express";
import cors from "cors";
import { createServer } from "http";
import { setupAuth } from "./auth";
import advisoryRouter from "./routes/advisory";
import uploadRouter from "./routes/upload";
import vegetationRouter from "./routes/vegetation";
import testVegetationRouter from "./routes/test-vegetation";
import textToSpeechRouter from "./routes/text-to-speech";
import directTestRouter from "./routes/direct-test";
import soilAnalysisRouter from "./routes/soil-analysis";
import pestAnalysisRouter from "./routes/pest-analysis";
import productRouter from "./routes/products";
import { socialPostsRouter } from "./routes/social-posts";
import userRouter from "./routes/users";
import placesRouter from "./routes/places";
import dbSwitcherRouter from "./routes/db-switcher";
import { db } from "./db";
import { farmBoundaries } from "@shared/schema";
import { eq } from "drizzle-orm";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { setupVite, serveStatic } from "./vite";
import axios from "axios";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create Express app and HTTP server
const app = express();
const PORT = parseInt(process.env.PORT || '5000', 10);
const server = createServer(app);

// Enable CORS
app.use(cors({
  origin: true,
  credentials: true
}));

// Parse JSON and URL-encoded bodies
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Setup authentication
setupAuth(app);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', api: true, timestamp: new Date().toISOString() });
});

// Mount API routes
app.use('/api/text-to-speech', textToSpeechRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/vegetation', vegetationRouter);
app.use('/api/test-vegetation', testVegetationRouter);
app.use('/api/advisory', advisoryRouter);
app.use('/api/direct-test', directTestRouter);
app.use('/api/soil-analysis', soilAnalysisRouter);
app.use('/api/pest-analysis', pestAnalysisRouter);
app.use('/api/agrovet-products', productRouter);
app.use('/api/products', productRouter);
app.use('/api/social-posts', socialPostsRouter);
app.use('/api/users', userRouter);
app.use('/api/places', placesRouter);
app.use('/api/db-switcher', dbSwitcherRouter);

// Proxy endpoint for Overpass API to avoid CORS issues
app.get('/api/proxy/overpass', async (req, res) => {
  try {
    const query = req.query.data;
    if (!query) {
      return res.status(400).json({ error: 'Missing data parameter' });
    }
    
    const overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query as string)}`;
    console.log(`[Server] Proxying Overpass API request`);
    
    const response = await axios.get(overpassUrl, { 
      timeout: 30000,
      headers: {
        'User-Agent': 'FarmIT App/1.0'
      }
    });
    
    res.json(response.data);
  } catch (error: any) {
    console.error('[Server] Overpass API proxy error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch data from Overpass API',
      message: error.message
    });
  }
});

// Farm boundaries endpoints
app.get("/api/farm-boundaries", async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Check if user is admin
    const isAdmin = req.user.role === 'admin';
    
    // If admin, return all farms; otherwise, return only the user's farms
    const farms = isAdmin 
      ? await db.select().from(farmBoundaries)
      : await db.select().from(farmBoundaries).where(eq(farmBoundaries.userId, req.user.id));
    
    res.json(farms);
  } catch (error) {
    console.error("Error fetching farm boundaries:", error);
    res.status(500).json({ error: "Failed to fetch farm boundaries" });
  }
});

app.post("/api/farm-boundaries", async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Extract data from request body
    const { plantingDate, expectedHarvestDate, ...otherData } = req.body;
    
    // Convert ISO string dates to Date objects
    const parsedPlantingDate = plantingDate ? new Date(plantingDate) : null;
    const parsedHarvestDate = expectedHarvestDate ? new Date(expectedHarvestDate) : null;
    
    // Save the farm boundary
    const farm = await db.insert(farmBoundaries).values({
      ...otherData,
      plantingDate: parsedPlantingDate,
      expectedHarvestDate: parsedHarvestDate,
      userId: req.user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    
    res.status(201).json(farm[0]);
  } catch (error) {
    console.error("Error creating farm boundary:", error);
    res.status(500).json({ error: "Failed to create farm boundary" });
  }
});

// We'll determine if we're in production or development
const isProduction = process.env.NODE_ENV === 'production' || process.env.REPLIT_DEPLOYMENT === 'true';

// Start server
(async () => {
  try {
    console.log(`[Server] Starting in ${isProduction ? 'production' : 'development'} mode`);
    
    if (isProduction) {
      // In production, serve static files from dist/public
      const staticPath = path.join(__dirname, '../dist/public');
      if (fs.existsSync(staticPath)) {
        app.use(express.static(staticPath));
        console.log(`[Server] Serving static files from: ${staticPath}`);
        
        // Serve index.html for all non-api routes to support SPA routing
        app.get('*', (req, res, next) => {
          if (req.path.startsWith('/api')) {
            return next(); // Skip API routes
          }
          
          if (req.path.includes('.')) {
            return next(); // Skip files with extensions (static assets)
          }
          
          // For all other routes, send the index.html file
          console.log(`[Server] Serving SPA route: ${req.path}`);
          res.sendFile(path.join(staticPath, 'index.html'));
        });
      } else {
        console.error(`[Server] Error: Static path not found at ${staticPath}`);
      }
    } else {
      // In development, use Vite
      await setupVite(app, server);
    }
    
    // Start the server
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`[Server] Server running at http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Failed to start server:', error);
    process.exit(1);
  }
})();

// Global error handlers
process.on('uncaughtException', (error) => {
  console.error('[Server] Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Server] Unhandled Rejection at:', promise, 'reason:', reason);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[Server] Port ${PORT} is already in use`);
    process.exit(1);
  } else {
    console.error('[Server] Server error:', error);
    process.exit(1);
  }
});