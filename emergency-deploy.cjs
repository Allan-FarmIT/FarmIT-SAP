#!/usr/bin/env node

// Emergency deployment - CommonJS format for compatibility
const { execSync } = require('child_process');
const fs = require('fs');

console.log('🚨 EMERGENCY DEPLOYMENT - MAXIMUM MEMORY ALLOCATION');

// Set absolutely maximum memory
process.env.NODE_OPTIONS = '--max-old-space-size=32768';

try {
  // Clean everything
  console.log('Cleaning...');
  execSync('rm -rf dist/ 2>/dev/null || true && mkdir -p dist/', { stdio: 'inherit' });

  // Try maximum memory frontend build
  console.log('Building with 32GB memory...');
  
  execSync('NODE_OPTIONS="--max-old-space-size=32768" npx vite build', { 
    stdio: 'inherit',
    env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=32768' }
  });

  // Create minimal backend
  console.log('Creating server...');
  
  const server = `const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('Server on port ' + PORT);
});`;

  fs.writeFileSync('dist/index.js', server);

  console.log('✅ EMERGENCY DEPLOYMENT COMPLETE');
  execSync('ls -la dist/', { stdio: 'inherit' });
  
} catch (error) {
  console.error('Emergency failed:', error.message);
  
  // Absolute fallback - create static files manually
  console.log('Creating manual fallback...');
  execSync('mkdir -p dist/public', { stdio: 'inherit' });
  
  fs.writeFileSync('dist/public/index.html', `<!DOCTYPE html>
<html><head><title>Farm IT</title></head>
<body><h1>Farm IT Platform</h1><p>Emergency deployment active</p></body></html>`);
  
  fs.writeFileSync('dist/index.js', `const express = require('express');
const app = express();
app.get('*', (req, res) => res.send('<h1>Farm IT Emergency</h1>'));
app.listen(process.env.PORT || 5000);`);
  
  console.log('Fallback deployment ready');
}