import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

for (const file of tracked) {
  if (file.startsWith('.github/') || file.startsWith('.git/') ||
      file.startsWith('android/') || file.startsWith('ios/') ||
      file.startsWith('node_modules/') || file.startsWith('dist/') ||
      file.startsWith('scripts/') || file === 'package.json' ||
      file === 'package-lock.json' || file === 'capacitor.config.ts' || file === 'capacitor.config.json') continue;
  const source = resolve(root, file);
  if (!existsSync(source)) continue;
  const destination = resolve(output, file);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
}
execFileSync('npx', ['esbuild', 'scripts/native-bridge.js', '--bundle', '--format=iife', '--global-name=MCNativeBundle', '--outfile=dist/native-bridge.js'], { stdio: 'inherit' });
const stagedIndex = resolve(output, 'index.html');
if (existsSync(stagedIndex)) {
  const html = readFileSync(stagedIndex, 'utf8');
  if (!html.includes('native-bridge.js')) {
    writeFileSync(stagedIndex, html.replace('</head>', '  <script src="./native-bridge.js"></script>\n</head>'));
  }
}
console.log(`Web assets staged in dist/ (${tracked.length} tracked paths checked).`);
