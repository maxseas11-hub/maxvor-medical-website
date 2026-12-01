const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const distDir = path.join(__dirname, 'dist');
const zipFile = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, '..', 'maxvor-medical-website-dist.zip');
const tempRoot = fs.realpathSync(os.tmpdir());
const packageDir = fs.mkdtempSync(path.join(tempRoot, 'maxvor-package-'));

try {
  fs.cpSync(distDir, packageDir, {
    recursive: true,
    filter(source) {
      const entry = path.relative(distDir, source).split(path.sep).join('/').toLowerCase();
      return !/^(?:api|app_data|assets\/uploads)(?:\/|$)/.test(entry);
    },
  });
  const archive = [
    "$ErrorActionPreference = 'Stop'",
    'Add-Type -AssemblyName System.IO.Compression.FileSystem',
    "$partial = $env:MAXVOR_PACKAGE_ZIP + '.' + [Guid]::NewGuid().ToString('N') + '.tmp'",
    'try {',
    '  [System.IO.Compression.ZipFile]::CreateFromDirectory($env:MAXVOR_PACKAGE_ROOT, $partial)',
    '  if ([System.IO.File]::Exists($env:MAXVOR_PACKAGE_ZIP)) {',
    '    [System.IO.File]::Replace($partial, $env:MAXVOR_PACKAGE_ZIP, $null)',
    '  } else {',
    '    [System.IO.File]::Move($partial, $env:MAXVOR_PACKAGE_ZIP)',
    '  }',
    '} finally {',
    '  [System.IO.File]::Delete($partial)',
    '}',
  ].join('\n');
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', archive], {
    env: { ...process.env, MAXVOR_PACKAGE_ROOT: packageDir, MAXVOR_PACKAGE_ZIP: zipFile },
    stdio: 'inherit',
  });
} finally {
  if (path.dirname(packageDir) === tempRoot) fs.rmSync(packageDir, { recursive: true, force: true });
}

console.log('Zip package generated at:', zipFile);
