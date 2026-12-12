import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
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
console.log(`Web assets staged in dist/ (${tracked.length} tracked paths checked).`);
