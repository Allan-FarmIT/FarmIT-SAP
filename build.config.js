import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Memory-efficient build configuration
const BUILD_CONFIG = {
  // Reduce Node.js heap size for memory-constrained environments
  maxOldSpaceSize: process.env.BUILD_MEMORY_LIMIT || '2048',
  // Use minification to reduce bundle size
  minify: true,
  // Split chunks to reduce memory pressure
  chunkSizeWarningLimit: 1000,
  // Enable tree shaking
  treeShaking: true
};

console.log('[Build] Starting memory-efficient build process...');
console.log(`[Build] Memory limit: ${BUILD_CONFIG.maxOldSpaceSize}MB`);

try {
  // Step 1: Build the frontend with memory optimization
  console.log('[Build] Building frontend with Vite...');
  execSync(`NODE_OPTIONS="--max-old-space-size=${BUILD_CONFIG.maxOldSpaceSize}" npx vite build`, {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production'
    }
  });

  // Step 2: Build the backend with simplified server
  console.log('[Build] Building backend with esbuild...');
  
  // Use simplified production server for build
  const serverFile = fs.existsSync('server/index.production.ts') 
    ? 'server/index.production.ts' 
    : 'server/index.ts';
    
  execSync(`NODE_OPTIONS="--max-old-space-size=1024" npx esbuild ${serverFile} --platform=node --packages=external --bundle --format=esm --outdir=dist --minify`, {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production'
    }
  });

  console.log('[Build] Build completed successfully!');
  
} catch (error) {
  console.error('[Build] Build failed:', error.message);
  process.exit(1);
}