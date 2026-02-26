const { exec } = require('child_process');

// Force database schema push with all new tables created
exec('echo "+" | npx drizzle-kit push --force', (error, stdout, stderr) => {
  if (error) {
    console.error(`Error: ${error}`);
    return;
  }
  console.log(`Schema pushed successfully: ${stdout}`);
  if (stderr) {
    console.error(`Warnings: ${stderr}`);
  }
});