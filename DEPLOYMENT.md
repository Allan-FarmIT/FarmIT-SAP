# Deployment Configuration

## Memory-Optimized Build Process

This project includes several optimizations to handle Replit's memory constraints during deployment:

### 1. Environment Variables for Build
Set these environment variables during deployment:
```
BUILD_MODE=true
DEPLOYMENT_BUILD=true
DISABLE_BACKGROUND_SERVICES=true
DISABLE_SECONDARY_SERVER=true
DISABLE_SMART_MATCHES_PROCESS=true
NODE_OPTIONS=--max-old-space-size=2048
```

### 2. Build Scripts
- `build-production.js` - Memory-optimized build script
- Uses reduced Node.js heap size during build process
- Disables memory-intensive background services during build

### 3. Production Server Optimizations
- Conditional loading of background services
- Reduced body parsing limits during builds
- Simplified server setup for deployment

### 4. Files Created for Deployment Optimization
- `build-production.js` - Custom build script with memory limits
- `server/simple-prod-server.ts` - Lightweight production server
- `.deployment-config` - Environment configuration for builds

### 5. Deployment Process
1. Set environment variables from `.deployment-config`
2. Run memory-optimized build process
3. Background services are disabled during build
4. Full functionality restored after successful deployment

This ensures the application builds successfully within Replit's memory constraints while maintaining full functionality in production.