import fs from 'fs';
import path from 'path';

// Create a simplified APK-like package for Farm IT
function createFarmITMobilePackage() {
    console.log('🌱 Creating Farm IT Mobile Package...');
    
    // Create the mobile app structure
    const appData = {
        name: "Farm IT",
        package: "com.farmit.app",
        version: "1.0.0",
        description: "Agricultural Platform for Kenyan Farmers",
        url: "https://ddb35d14-7e45-4ca0-8b9a-8afc80839ef8-00-1mis61z1r1xiu.worf.replit.dev",
        icon: "🌱",
        features: [
            "Crop Management",
            "Market Prices", 
            "Weather Data",
            "Disease Detection",
            "Farmer Social Network",
            "Agricultural Advisory"
        ]
    };

    // Create installation instructions
    const installGuide = `
Farm IT Mobile App Installation Guide
====================================

📱 OPTION 1: Direct Web App Installation
1. Open your Android browser
2. Visit: ${appData.url}
3. Click menu (⋮) → "Add to Home Screen"
4. Tap "Install" → "Add"

🔗 OPTION 2: PWA Installation  
1. Visit the Farm IT website on your phone
2. Look for "Install App" banner at bottom
3. Tap "Install" to add to home screen

📦 OPTION 3: APK Generation (Advanced)
1. Use Android Studio with the files in client/android/
2. Build APK: ./gradlew assembleDebug
3. Install generated APK file

✅ Features Available:
${appData.features.map(f => `- ${f}`).join('\n')}

📞 Support: Contact Farm IT support team for installation help
`;

    // Write the installation package
    fs.writeFileSync('Farm-IT-Mobile-Installer.txt', installGuide);
    
    // Create a simple mobile redirect page
    const mobileHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Farm IT - Install Mobile App</title>
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, sans-serif;
            background: linear-gradient(135deg, #059669, #10b981);
            color: white; 
            text-align: center; 
            padding: 20px;
            margin: 0;
        }
        .container { 
            max-width: 400px; 
            margin: 0 auto;
            background: rgba(255,255,255,0.1);
            border-radius: 20px;
            padding: 30px;
            backdrop-filter: blur(10px);
        }
        .logo { 
            font-size: 4rem; 
            margin-bottom: 20px; 
        }
        h1 { 
            margin-bottom: 10px;
            font-size: 2rem;
        }
        .install-btn {
            background: #fff;
            color: #059669;
            border: none;
            padding: 15px 30px;
            border-radius: 25px;
            font-size: 1.1rem;
            font-weight: bold;
            margin: 10px;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
            transition: transform 0.2s;
        }
        .install-btn:hover {
            transform: scale(1.05);
        }
        .features {
            text-align: left;
            margin: 20px 0;
        }
        .feature-item {
            margin: 8px 0;
            padding-left: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">🌱</div>
        <h1>Farm IT</h1>
        <p>Agricultural Platform for Kenyan Farmers</p>
        
        <a href="${appData.url}" class="install-btn">
            📱 Open Farm IT App
        </a>
        
        <div class="features">
            <h3>Features:</h3>
            ${appData.features.map(f => `<div class="feature-item">✓ ${f}</div>`).join('')}
        </div>
        
        <p style="font-size: 0.9rem; opacity: 0.8; margin-top: 30px;">
            Add this page to your home screen for easy access
        </p>
    </div>
    
    <script>
        // Auto-redirect to main app after 3 seconds
        setTimeout(() => {
            window.location.href = '${appData.url}';
        }, 3000);
        
        // Show install prompt if available
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js');
        }
    </script>
</body>
</html>`;

    fs.writeFileSync('farm-it-mobile.html', mobileHTML);
    
    console.log('✅ Farm IT Mobile Package Created!');
    console.log('📱 Files generated:');
    console.log('   - Farm-IT-Mobile-Installer.txt (Installation guide)');
    console.log('   - farm-it-mobile.html (Mobile app page)');
    console.log('');
    console.log('🎯 To install on Android:');
    console.log('1. Open farm-it-mobile.html on your phone');
    console.log('2. Or visit the Farm IT website directly');
    console.log('3. Use "Add to Home Screen" feature');
    
    return {
        success: true,
        files: ['Farm-IT-Mobile-Installer.txt', 'farm-it-mobile.html'],
        appData
    };
}

export { createFarmITMobilePackage };

// Run the function
createFarmITMobilePackage();