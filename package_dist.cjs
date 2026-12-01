const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const distDir = path.join(__dirname, 'dist');
const packageDir = path.join(__dirname, '.production-package');
const zipFile = path.join(__dirname, '..', 'maxvor-medical-website-dist.zip');

if (fs.existsSync(packageDir)) {
  fs.rmSync(packageDir, { recursive: true, force: true });
}
fs.mkdirSync(packageDir, { recursive: true });

// Copy only deployable static files. Never package local dynamic API data or
// uploaded assets; those must remain protected on the production server.
const psScript = [
  `Copy-Item -Path '${distDir}\\*' -Destination '${packageDir}' -Recurse -Force`,
  `if (Test-Path '${path.join(packageDir, 'api')}') { Remove-Item -Path '${path.join(packageDir, 'api')}' -Recurse -Force }`,
  `if (Test-Path '${path.join(packageDir, 'assets', 'uploads')}') { Remove-Item -Path '${path.join(packageDir, 'assets', 'uploads')}' -Recurse -Force }`,
  `Compress-Archive -Path '${packageDir}\\*' -DestinationPath '${zipFile}' -Force`
].join('; ');
execSync(`powershell -NoProfile -Command "${psScript}"`, { stdio: 'inherit' });
fs.rmSync(packageDir, { recursive: true, force: true });

console.log('Zip package generated at:', zipFile);
