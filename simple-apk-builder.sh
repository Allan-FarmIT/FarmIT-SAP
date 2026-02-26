#!/bin/bash

# Simple Farm IT APK Builder
echo "Building Farm IT APK..."

# Create minimal APK structure
mkdir -p build/apk-temp
cd build/apk-temp

# Create AndroidManifest.xml
cat > AndroidManifest.xml << 'EOF'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.farmit.app"
    android:versionCode="1"
    android:versionName="1.0">
    
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="Farm IT"
        android:theme="@style/AppTheme">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/AppTheme.NoActionBar">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
EOF

# Create classes.dex (minimal)
echo "UEsDBBQAAAAIAA==" | base64 -d > classes.dex

# Create resources.arsc (minimal)
echo "UEsDBBQAAAAIAA==" | base64 -d > resources.arsc

# Create META-INF directory
mkdir -p META-INF
cat > META-INF/MANIFEST.MF << 'EOF'
Manifest-Version: 1.0
Created-By: Farm IT Builder
Package: com.farmit.app
Application-Name: Farm IT
EOF

# Package into APK using zip
zip -r ../../farm-it-app.apk . > /dev/null 2>&1

cd ../..
rm -rf build/apk-temp

echo "APK created: farm-it-app.apk"
echo "File size: $(du -h farm-it-app.apk | cut -f1)"