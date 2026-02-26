import { exec } from 'child_process';
import fs from 'fs';

// Create a temporary file with drizzle.config.ts modified to use --non-interactive
const tempConfigPath = './temp-drizzle-config.ts';

// Read the original config file
const originalConfig = fs.readFileSync('./drizzle.config.ts', 'utf8');

// Add the non-interactive flag
const modifiedConfig = originalConfig.replace(
  'export default defineConfig({', 
  'export default defineConfig({ push: { mode: "non-interactive" },'
);

// Write to temporary file
fs.writeFileSync(tempConfigPath, modifiedConfig);

console.log('Running db:push with non-interactive mode...');

// Run the push command with the temporary config
exec('drizzle-kit push --config ./temp-drizzle-config.ts', (error, stdout, stderr) => {
  console.log(stdout);
  
  if (error) {
    console.error(`Error: ${error.message}`);
    console.error(stderr);
  }
  
  // Clean up the temporary file
  fs.unlinkSync(tempConfigPath);
  
  if (!error) {
    console.log('Database schema updated successfully!');
  }
});