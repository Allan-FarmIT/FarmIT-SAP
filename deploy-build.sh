#!/bin/bash

# Ultra-lightweight deployment build script
# Maximum memory optimization for Replit deployment success

echo "[Deploy] Starting ultra-optimized deployment build..."

# Set all deployment environment variables
export BUILD_MODE=true
export DEPLOYMENT_BUILD=true
export REPLIT_DEPLOYMENT=true
export NODE_OPTIONS="--max-old-space-size=4096"
export DISABLE_BACKGROUND_SERVICES=true
export DISABLE_SECONDARY_SERVER=true
export DISABLE_SMART_MATCHES_PROCESS=true

echo "[Deploy] Environment configured for memory optimization"

# Clean any existing dist
rm -rf dist/
mkdir -p dist/

# Build frontend with maximum memory allocation
echo "[Deploy] Building frontend with Vite..."
NODE_OPTIONS="--max-old-space-size=4096" npx vite build

# Check if frontend build succeeded
if [ $? -ne 0 ]; then
    echo "[Deploy] Frontend build failed"
    exit 1
fi

# Build ultra-simplified backend
echo "[Deploy] Building ultra-simplified backend..."
NODE_OPTIONS="--max-old-space-size=2048" npx esbuild server/index.production.ts \
  --platform=node \
  --packages=external \
  --bundle \
  --format=esm \
  --outfile=dist/index.js \
  --minify \
  --tree-shaking=true \
  --target=node18

# Check if backend build succeeded
if [ $? -ne 0 ]; then
    echo "[Deploy] Backend build failed"
    exit 1
fi

echo "[Deploy] Build completed successfully!"
echo "[Deploy] Frontend size: $(du -sh dist/assets 2>/dev/null || echo 'N/A')"
echo "[Deploy] Backend size: $(du -sh dist/index.js)"

# Verify build artifacts
if [ -f "dist/index.js" ] && [ -f "dist/index.html" ]; then
    echo "[Deploy] ✅ All deployment artifacts ready"
    exit 0
else
    echo "[Deploy] ❌ Missing deployment artifacts"
    exit 1
fi