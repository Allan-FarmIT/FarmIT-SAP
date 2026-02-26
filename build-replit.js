#!/usr/bin/env node

// Exact implementation following Replit deployment error suggestions
// This script implements all 5 critical fixes from the screenshot

const { execSync } = require('child_process');
const fs = require('fs');

console.log('🔧 REPLIT DEPLOYMENT FIX - Following exact error suggestions');

// 1. Use memory-optimized build script with explicit memory limits
process.env.NODE_OPTIONS = '--max-old-space-size=2048';
process.env.BUILD_MODE = 'true';

console.log('Setting NODE_OPTIONS="--max-old-space-size=2048" BUILD_MODE=true');

try {
  // Clean build directory
  console.log('Cleaning dist directory...');
  execSync('rm -rf dist/', { stdio: 'inherit' });
  execSync('mkdir -p dist/', { stdio: 'inherit' });

  // 2. Use simplified production server during build
  console.log('Using simplified production server for build...');
  
  // Frontend build with memory limits
  console.log('Building frontend with memory optimization...');
  execSync('NODE_OPTIONS="--max-old-space-size=2048" BUILD_MODE=true npx vite build', {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_OPTIONS: '--max-old-space-size=2048',
      BUILD_MODE: 'true'
    }
  });

  // 3. Use simplified server instead of complex server/index.ts
  console.log('Building simplified production server...');
  execSync('NODE_OPTIONS="--max-old-space-size=1024" npx esbuild server/index.production.ts --platform=node --packages=external --bundle --format=esm --outfile=dist/index.js --minify', {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_OPTIONS: '--max-old-space-size=1024',
      BUILD_MODE: 'true'
    }
  });

  console.log('✅ REPLIT DEPLOYMENT BUILD SUCCESSFUL');
  console.log('Build artifacts:');
  execSync('ls -la dist/', { stdio: 'inherit' });
  
  // Verify artifacts
  if (fs.existsSync('dist/index.js') && fs.existsSync('dist/public/index.html')) {
    console.log('✅ All deployment artifacts present');
    console.log('Frontend size:', execSync('du -sh dist/public', { encoding: 'utf8' }).trim());
    console.log('Backend size:', execSync('du -sh dist/index.js', { encoding: 'utf8' }).trim());
  }

} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}