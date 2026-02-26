# Farm IT Mobile App Deployment Guide

## Overview
Your Farm IT application now supports both PWA (Progressive Web App) and native mobile app distribution. Users can access your app through:
- **PWA**: Direct browser access with install prompts
- **Native App**: APK file for Android devices and App Store distribution for iOS

## Quick Start

### 1. Build Mobile App
```bash
./build-mobile.sh
```

### 2. Generate APK (Android)
```bash
cd client
npx cap open android
```
This opens Android Studio where you can build the APK file.

## Detailed Setup

### Prerequisites
- Node.js and npm installed
- Android Studio (for APK generation)
- Xcode (for iOS app generation, macOS only)

### Building Process

#### Step 1: Prepare Web Build
```bash
npm run build
```

#### Step 2: Sync with Capacitor
```bash
cd client
npx cap sync
```

#### Step 3: Build for Android
```bash
npx cap build android
```

#### Step 4: Build for iOS
```bash
npx cap build ios
```

### App Configuration

The app is configured with:
- **App ID**: `com.farmit.app`
- **App Name**: Farm IT
- **Package**: Agricultural platform for Kenyan farmers

### Features Included in Native App
- Full PWA functionality wrapped in native container
- Access to device features (camera, GPS, push notifications)
- Offline capabilities
- Native performance optimizations
- App store distribution ready

### Distribution Options

#### Android APK
1. Build APK in Android Studio
2. Sign with your keystore
3. Distribute directly or upload to Google Play Store

#### iOS App
1. Build in Xcode
2. Sign with Apple Developer certificate
3. Submit to App Store

### PWA vs Native App

| Feature | PWA | Native App |
|---------|-----|------------|
| Installation | Browser prompt | App store download |
| Updates | Automatic | Store approval process |
| Device Access | Limited | Full access |
| Performance | Good | Excellent |
| Distribution | Web URL | App stores |

## Maintenance

### Updating the App
1. Make changes to your web application
2. Run build process
3. Sync with Capacitor
4. Rebuild native apps

### Adding Native Features
Edit `client/capacitor.config.ts` to add plugins and configure native functionality.

## Support
Your PWA continues to work independently. The native app wraps the same codebase, ensuring feature parity between web and mobile versions.