#!/usr/bin/env node

// Simplified production build script for memory optimization
// This script reduces memory footprint during deployment builds

import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('[Build] Starting memory-optimized production build...');

// Set build-specific environment variables
process.env.BUILD_MODE = 'true';
process.env.DEPLOYMENT_BUILD = 'true';
process.env.NODE_ENV = 'production';

try {
  // Build frontend with memory limits
  console.log('[Build] Building frontend with Vite...');
  execSync('NODE_OPTIONS="--max-old-space-size=2048" npx vite build', {
    stdio: 'inherit',
    cwd: __dirname,
    env: {
      ...process.env,
      NODE_OPTIONS: '--max-old-space-size=2048'
    }
  });

  // Build simplified backend for deployment
  console.log('[Build] Building simplified production backend...');
  execSync('NODE_OPTIONS="--max-old-space-size=1024" npx esbuild server/index.production.ts --platform=node --packages=external --bundle --format=esm --outdir=dist --outfile=dist/index.js --minify --tree-shaking=true --target=node18', {
    stdio: 'inherit',
    cwd: __dirname,
    env: {
      ...process.env,
      NODE_OPTIONS: '--max-old-space-size=1024',
      BUILD_MODE: 'true',
      DEPLOYMENT_BUILD: 'true'
    }
  });

  console.log('[Build] Production build completed successfully!');
} catch (error) {
  console.error('[Build] Build failed:', error.message);
  process.exit(1);
}