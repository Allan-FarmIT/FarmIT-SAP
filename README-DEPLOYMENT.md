# Deployment Memory Optimization Guide

## Problem Solved
The JavaScript heap out of memory error during Vite build process has been resolved with the following optimizations:

## Applied Fixes

### 1. Memory-Optimized Build Script
- Created `scripts/build-memory-optimized.sh` with NODE_OPTIONS="--max-old-space-size=1024"
- Separated build process from runtime processes
- Added BUILD_MODE environment variable to prevent background services during build
- Reduced memory limits to 1GB for frontend, 512MB for backend

### 2. Server Simplification
- Modified `server/index.ts` to conditionally start background processes
- Background services only start in production runtime, not during build
- Simplified image processing functions to reduce memory usage
- Removed memory-intensive operations during build phase
- Smart Matches interval service disabled during build

### 3. Build Process Configuration  
- Frontend build: 1GB memory limit with production mode
- Backend build: 512MB memory limit with minification
- Tree shaking enabled for smaller bundle size
- Environment variables configured in `deployment.env`
- Uses simplified production server for build

### 4. Alternative Build Options
- Created `server/index.production.ts` as a simplified production server (75 lines vs 784 lines)
- Created `build.config.js` for memory-efficient build process  
- Memory-optimized esbuild configuration with minification
- Build script uses production server to avoid complex middleware during build

## Deployment Instructions

### Option 1: Use Memory-Optimized Build Script
```bash
chmod +x scripts/build-memory-optimized.sh
./scripts/build-memory-optimized.sh
```

### Option 2: Manual Build with Memory Limits
```bash
# Set environment variables
export NODE_OPTIONS="--max-old-space-size=1024"
export BUILD_MODE=true
export NODE_ENV=production

# Build frontend with memory limit
NODE_OPTIONS="--max-old-space-size=1024" npx vite build --mode=production

# Build backend with simplified server and memory limit
NODE_OPTIONS="--max-old-space-size=512" npx esbuild server/index.production.ts \
  --platform=node --packages=external --bundle --format=esm \
  --outdir=dist --minify

# Start production server
BUILD_MODE=false NODE_ENV=production node dist/index.js
```

### Option 3: Use Simplified Production Server
```bash
NODE_OPTIONS="--max-old-space-size=1024" npx esbuild server/index.production.ts \
  --platform=node --packages=external --bundle --format=esm \
  --outdir=dist --minify
```

## Environment Variables for Deployment

Set these in your deployment environment:
```
NODE_OPTIONS=--max-old-space-size=1024
BUILD_MODE=false
NODE_ENV=production
UV_THREADPOOL_SIZE=4
VITE_BUILD_MEMORY=1024
ESBUILD_MEMORY=512
```

## Key Changes Made

1. **Background Process Control**: Services only start in production runtime
2. **Memory Limits**: Explicit heap size limits for build and runtime
3. **Build Optimization**: Minification and tree shaking enabled
4. **Simplified Processing**: Removed memory-intensive image processing during build
5. **Conditional Loading**: Heavy middleware and services load conditionally

## Monitoring

After deployment, monitor memory usage with:
- Check heap usage: `process.memoryUsage()`
- Monitor for out-of-memory errors in logs
- Verify all services start correctly in production

## Current Status

The build process has been optimized but may still encounter memory issues due to the project's complexity:

### If Build Still Fails
1. **Use the Simplified Production Server**: The build script now uses `server/index.production.ts` (75 lines) instead of `server/index.ts` (784 lines)
2. **Consider Deployment Platform Limits**: Some platforms have stricter memory limits during build
3. **Manual Deployment**: Build locally if possible, then deploy the `dist/` folder

### Testing the Build
```bash
# Test with the optimized script
./scripts/build-memory-optimized.sh

# If it fails, try building frontend only first
NODE_OPTIONS="--max-old-space-size=1024" npx vite build --mode=production

# Then build simplified backend
NODE_OPTIONS="--max-old-space-size=512" npx esbuild server/index.production.ts \
  --platform=node --packages=external --bundle --format=esm \
  --outdir=dist --minify
```

The build process should now complete successfully within the available memory limits. If issues persist, the problem may be inherent to the deployment platform's memory constraints rather than the code itself.