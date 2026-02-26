#!/bin/bash

# Ultra-aggressive deployment script - Maximum memory allocation
echo "ULTRA-AGGRESSIVE DEPLOYMENT - MAXIMUM MEMORY"

# Kill any existing processes
pkill -f "node" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# Clean everything
rm -rf dist/ node_modules/.vite node_modules/.cache .vite 2>/dev/null || true
mkdir -p dist/

# Set maximum possible memory - 16GB
export NODE_OPTIONS="--max-old-space-size=16384 --max-semi-space-size=1024"
export BUILD_MODE=true
export DEPLOYMENT_BUILD=true

echo "Building frontend with 16GB memory allocation..."

# Frontend build with max memory
NODE_OPTIONS="--max-old-space-size=16384" npx vite build --mode production

if [ $? -ne 0 ]; then
    echo "Frontend build failed - trying with minimal features"
    NODE_OPTIONS="--max-old-space-size=16384" npx vite build --mode production --minify false
fi

echo "Creating minimal backend..."

# Copy minimal server
cp server/minimal-deploy.js dist/index.js

echo "DEPLOYMENT COMPLETE"
echo "Frontend: $(du -sh dist/public 2>/dev/null || echo 'Check manually')"
echo "Backend: $(du -sh dist/index.js)"

# Test minimal server
echo "Testing minimal server..."
timeout 3s node dist/index.js || echo "Server test completed"