import { packager } from '@electron/packager';
import { execFileSync } from 'node:child_process';
import { copyFile, cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { name, version } = require('../package.json');
const appName = 'Kinda Joke Bro';
const dir = await mkdtemp(join(tmpdir(), 'kjb-'));

try {
  await cp('build/web', join(dir, 'dist'), { recursive: true });
  await copyFile('desktop/main.cjs', join(dir, 'main.cjs'));
  await writeFile(join(dir, 'package.json'), JSON.stringify({ name, version, main: 'main.cjs' }));
  const outputs = await packager({
    dir,
    name: appName,
    appBundleId: 'it.kjb.oikia',
    icon: resolve('desktop/Oikia.icns'),
    electronVersion: require('electron/package.json').version,
    out: 'build/desktop',
    overwrite: true,
  });
  for (const output of outputs) {
    if (process.platform === 'darwin') {
      const bundle = join(output, appName + '.app');
      execFileSync('codesign', ['--force', '--deep', '--sign', '-', '--preserve-metadata=entitlements', bundle]);
      execFileSync('codesign', ['--verify', '--deep', '--strict', bundle]);
      if (process.arch === 'arm64') {
        execFileSync('python3', ['desktop/package-root.py', bundle], { stdio: 'inherit' });
      }
      console.log(bundle);
    } else {
      console.log(output);
    }
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
