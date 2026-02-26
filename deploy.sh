#!/bin/bash
# Enhanced deployment script for Farm IT

echo "================== Farm IT Deployment =================="
echo "Preparing deployment environment..."

# Set environment variables for deployment
export NODE_ENV=production
export REPLIT_DEPLOYMENT=true
export CUSTOM_DOMAIN=farmit-app.co.ke

# Run the deployment preparation script to create necessary files
echo "Running deployment preparation script..."
tsx scripts/prepare-deploy.js

# Build the production bundle
echo "Building for production..."
npm run build

# Create directory structure
echo "Setting up directory structure..."
mkdir -p public/assets
mkdir -p public/images
mkdir -p dist/public/images
mkdir -p dist/public/assets

# Copy static assets to both locations for redundancy
echo "Copying static assets..."
if [ -d "client/public/images" ]; then
  cp -r client/public/images/* public/images/ 2>/dev/null || echo "No images to copy from client/public/images"
  cp -r client/public/images/* dist/public/images/ 2>/dev/null || echo "No images to copy to dist/public/images"
fi

# Create assets directory
mkdir -p dist/public/assets
mkdir -p public/assets

# Copy logo and other key assets if they exist
echo "Copying key assets..."
if [ -f "client/public/farm-it-logo.jpg" ]; then
  cp client/public/farm-it-logo.jpg public/ 2>/dev/null
  cp client/public/farm-it-logo.jpg dist/public/ 2>/dev/null
  echo "Logo copied to deployment directories"
else
  # Fallback to copy from attached_assets if the logo exists there
  if [ -f "attached_assets/Logo 1 (1) (1).jpg" ]; then
    cp "attached_assets/Logo 1 (1) (1).jpg" public/farm-it-logo.jpg 2>/dev/null
    cp "attached_assets/Logo 1 (1) (1).jpg" dist/public/farm-it-logo.jpg 2>/dev/null
    echo "Logo copied from attached assets to deployment directories"
  elif [ -f "attached_assets/Farm IT LOGO (1).jpg" ]; then
    cp "attached_assets/Farm IT LOGO (1).jpg" public/farm-it-logo.jpg 2>/dev/null
    cp "attached_assets/Farm IT LOGO (1).jpg" dist/public/farm-it-logo.jpg 2>/dev/null
    echo "Logo copied from attached assets to deployment directories"
  fi
fi

# Copy all public assets to dist/public
echo "Ensuring all assets are available in dist/public..."
cp -r public/* dist/public/ 2>/dev/null

# Set up PWA files if they don't exist
echo "Setting up PWA files..."

if [ ! -f "dist/public/manifest.json" ]; then
  echo "Creating manifest.json..."
  cat > dist/public/manifest.json << 'EOL'
{
  "name": "Farm IT - Agricultural Management",
  "short_name": "Farm IT",
  "description": "Comprehensive agricultural management platform for Kenyan farmers",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#2a6b28",
  "theme_color": "#2a6b28",
  "orientation": "any",
  "icons": [
    {
      "src": "/farm-it-logo.jpg",
      "sizes": "192x192",
      "type": "image/jpeg",
      "purpose": "any"
    },
    {
      "src": "/farm-it-logo.jpg", 
      "sizes": "512x512",
      "type": "image/jpeg",
      "purpose": "any"
    }
  ],
  "categories": ["agriculture", "productivity", "utilities"],
  "shortcuts": [
    {
      "name": "Farm Map",
      "short_name": "Map",
      "description": "Open the farm mapping interface",
      "url": "/?page=farm-map"
    },
    {
      "name": "Plant Health Scanner",
      "short_name": "Scanner",
      "description": "Scan plants for diseases and pests",
      "url": "/?page=sensei"
    }
  ],
  "lang": "en",
  "dir": "ltr",
  "prefer_related_applications": false,
  "scope": "/",
  "serviceworker": {
    "src": "/sw.js",
    "scope": "/"
  }
}
EOL
fi

if [ ! -f "dist/public/sw.js" ]; then
  echo "Creating service worker..."
  cat > dist/public/sw.js << 'EOL'
// Service Worker for Farm IT PWA

const CACHE_NAME = 'farm-it-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/farm-it-logo.jpg'
];

// Install event - cache the essential files
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Cache opened');
        return cache.addAll(urlsToCache);
      })
      .catch(error => {
        console.error('Cache failed:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (CACHE_NAME !== cacheName) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests and API requests
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached response if found
        if (response) {
          return response;
        }

        // Clone the request as it can only be used once
        const fetchRequest = event.request.clone();

        // Try the network
        return fetch(fetchRequest)
          .then((networkResponse) => {
            // Check if we received a valid response
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }

            // Clone the response as it can only be used once
            const responseToCache = networkResponse.clone();

            // Save the response in cache for future
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return networkResponse;
          })
          .catch(() => {
            // If both cache and network fail, show a generic fallback
            if (event.request.url.indexOf('.html') > -1) {
              return caches.match('/index.html');
            }
            // For other resources, just fail gracefully
            return new Response('Network error happened', {
              status: 408,
              headers: { 'Content-Type': 'text/plain' }
            });
          });
      })
  );
});
EOL
fi

# Modify index.html to include PWA meta tags if missing
if [ -f "dist/public/index.html" ]; then
  echo "Checking for PWA meta tags in index.html..."
  
  # Check if manifest is linked in index.html
  if ! grep -q '<link rel="manifest"' dist/public/index.html; then
    echo "Adding manifest link to index.html..."
    sed -i 's/<head>/<head>\n    <link rel="manifest" href="\/manifest.json">/' dist/public/index.html
  fi
  
  # Check if theme-color is set
  if ! grep -q '<meta name="theme-color"' dist/public/index.html; then
    echo "Adding theme-color meta tag to index.html..."
    sed -i 's/<head>/<head>\n    <meta name="theme-color" content="#2a6b28">/' dist/public/index.html
  fi
  
  # Check if service worker registration is added
  if ! grep -q 'serviceWorker.register' dist/public/index.html; then
    echo "Adding inline service worker registration script to index.html..."
    cat > dist/public/inline-sw-script.txt << 'EOL'
<script>
  // Inline service worker
  if ('serviceWorker' in navigator) {
    // Create an inline service worker blob
    const swContent = `
      // Service Worker for Farm IT PWA
      const CACHE_NAME = 'farm-it-v1';
      const urlsToCache = [
        '/',
        '/index.html',
        '/manifest.json',
        '/farm-it-logo.jpg'
      ];

      // Install event - cache the essential files
      self.addEventListener('install', (event) => {
        event.waitUntil(
          caches.open(CACHE_NAME)
            .then((cache) => {
              console.log('Cache opened');
              return cache.addAll(urlsToCache);
            })
            .catch(error => {
              console.error('Cache failed:', error);
            })
        );
      });

      // Activate event - clean up old caches
      self.addEventListener('activate', (event) => {
        event.waitUntil(
          caches.keys().then((cacheNames) => {
            return Promise.all(
              cacheNames.map((cacheName) => {
                if (CACHE_NAME !== cacheName) {
                  return caches.delete(cacheName);
                }
              })
            );
          })
        );
      });

      // Fetch event - serve from cache, fallback to network
      self.addEventListener('fetch', (event) => {
        // Skip non-GET requests and API requests
        if (event.request.method !== 'GET' || event.request.url.includes('/api/')) {
          return;
        }

        event.respondWith(
          caches.match(event.request)
            .then((response) => {
              // Return cached response if found
              if (response) {
                return response;
              }

              // Clone the request as it can only be used once
              const fetchRequest = event.request.clone();

              // Try the network
              return fetch(fetchRequest)
                .then((networkResponse) => {
                  // Check if we received a valid response
                  if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                    return networkResponse;
                  }

                  // Clone the response as it can only be used once
                  const responseToCache = networkResponse.clone();

                  // Save the response in cache for future
                  caches.open(CACHE_NAME)
                    .then((cache) => {
                      cache.put(event.request, responseToCache);
                    });

                  return networkResponse;
                })
                .catch(() => {
                  // If both cache and network fail, show a generic fallback
                  if (event.request.url.indexOf('.html') > -1) {
                    return caches.match('/index.html');
                  }
                  // For other resources, just fail gracefully
                  return new Response('Network error happened', {
                    status: 408,
                    headers: { 'Content-Type': 'text/plain' }
                  });
                });
            })
        );
      });
    `;
    
    const blob = new Blob([swContent], {type: 'application/javascript'});
    const swUrl = URL.createObjectURL(blob);
    
    // Register the service worker from the blob URL
    window.addEventListener('load', function() {
      navigator.serviceWorker.register(swUrl).then(function(registration) {
        console.log('ServiceWorker registration successful with scope: ', registration.scope);
      }, function(err) {
        console.log('ServiceWorker registration failed: ', err);
      });
    });
  }
</script>
EOL
    # Insert the script right before </body>
    sed -i "s/<\/body>/$(sed 's:/:\\/:g' dist/public/inline-sw-script.txt)\n  <\/body>/" dist/public/index.html
    rm dist/public/inline-sw-script.txt
  fi
  
  # Add title if missing
  if ! grep -q '<title>' dist/public/index.html; then
    echo "Adding title to index.html..."
    sed -i 's/<head>/<head>\n    <title>Farm IT - Agricultural Management<\/title>/' dist/public/index.html
  fi
fi

# Create a bootstrap index.js file if it doesn't exist
if [ ! -f "dist/public/assets/index.js" ]; then
  echo "Creating bootstrap index.js file..."
  cat > dist/public/assets/index.js << 'EOL'
// Farm IT Application bootstrapper loaded
console.log("Farm IT Application bootstrapper loaded");

document.addEventListener('DOMContentLoaded', function() {
  console.log("DOM Content Loaded - Initializing Farm IT Application");
  
  // Register service worker
  if ('serviceWorker' in navigator) {
    console.log("Attempting to register service worker...");
    navigator.serviceWorker.register('/sw.js')
      .then(function(registration) {
        console.log('ServiceWorker registration successful with scope: ', registration.scope);
      })
      .catch(function(error) {
        console.error('ServiceWorker registration failed: ', error);
      });
  }
  
  // Perform health check
  fetch('/health')
    .then(response => response.json())
    .then(data => {
      console.log('Health check response:', JSON.stringify(data));
    })
    .catch(error => {
      console.error('Health check failed:', error);
      // Still show fallback UI
      console.log("Farm IT Application - Fallback Mode");
      document.getElementById('root').innerHTML = `
        <div style="padding: 20px; max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <img src="/farm-it-logo.jpg" alt="Farm IT Logo" style="max-width: 150px; display: block; margin: 0 auto 20px;">
          <h1 style="color: #2a6b28; text-align: center;">Farm IT</h1>
          <p style="text-align: center;">Your agricultural management platform is loading...</p>
          <div style="background: #f5f5f5; border-radius: 4px; padding: 15px; margin-top: 20px;">
            <h3>Application Status</h3>
            <p>The application is starting up. If it doesn't load within a few seconds, please try refreshing the page.</p>
            <p><a href="/status" style="color: #2a6b28;">View System Status</a></p>
          </div>
        </div>
      `;
    });

  // Fallback content during loading
  console.log("Farm IT Application - Fallback Mode");
});
EOL
fi

# Verify the deployment structure
echo "Verifying deployment structure..."
if [ -f "dist/public/index.html" ]; then
  echo "✓ index.html exists in dist/public"
else
  echo "✗ index.html is missing from dist/public"
fi

if [ -f "dist/public/farm-it-logo.jpg" ]; then
  echo "✓ Logo exists in dist/public"
else
  echo "✗ Logo is missing from dist/public"
fi

if [ -f "dist/public/manifest.json" ]; then
  echo "✓ PWA manifest exists in dist/public"
else
  echo "✗ PWA manifest is missing from dist/public"
fi

if [ -f "dist/public/sw.js" ]; then
  echo "✓ Service worker exists in dist/public"
else
  echo "✗ Service worker is missing from dist/public"
fi

if [ -f "dist/public/assets/index.js" ]; then
  echo "✓ Bootstrap JavaScript exists in dist/public/assets"
else
  echo "✗ Bootstrap JavaScript is missing from dist/public/assets"
fi

# Update database schema
echo "Running database schema update..."
npm run db:push

echo "================== Deployment Ready =================="
echo "Your application is ready for deployment!"
echo "You can now click the 'Deploy' button in Replit to deploy your application."
echo "Your app will be available at: https://farm-it-corodrick89.replit.app/"
echo "======================================================="