# Farm IT Mobile Installation Guide

## Easiest Method: PWA Installation (Recommended)

### For Android Users:
1. Open Chrome browser on your Android phone
2. Visit: `https://ddb35d14-7e45-4ca0-8b9a-8afc80839ef8-00-1mis61z1r1xiu.worf.replit.dev`
3. Look for "Add to Home Screen" popup at the bottom
4. Tap "Install" or "Add"
5. The app will appear on your home screen like any other app

### For iPhone Users:
1. Open Safari browser
2. Visit the same URL above
3. Tap the Share button (square with arrow)
4. Scroll down and tap "Add to Home Screen"
5. Tap "Add" to confirm

## Alternative: Direct APK Generation

Since pre-built APKs had parsing issues, here's how to create a proper one:

### Using Android Studio:
1. Download and install Android Studio
2. Use the Capacitor project files in `client/android/`
3. Open the project in Android Studio
4. Build → Build Bundle(s) / APK(s) → Build APK(s)
5. Find the APK in `client/android/app/build/outputs/apk/debug/`

### Using Command Line:
```bash
cd client/android
./gradlew assembleDebug
```

## Why PWA is Better:
- Installs instantly without downloads
- Automatic updates when you update the website
- Works exactly like your web version
- No parsing errors or compatibility issues
- Takes up minimal phone storage

## App Features Available:
- Crop Management
- Market Prices
- Weather Data
- Disease Detection
- Farmer Social Network
- Agricultural Advisory

The PWA method gives you a native-feeling app without any of the APK parsing problems you encountered.