import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const astroRequire = createRequire(require.resolve('astro/package.json'));
const snowpackRequire = createRequire(astroRequire.resolve('snowpack/package.json'));
const filePath = join(
  dirname(snowpackRequire.resolve('esinstall')),
  'rollup-plugins',
  'rollup-plugin-wrap-install-targets.js'
);

const originalProbe = "JSON.stringify(Object.keys(require('${normalizedFileName}')))";
const patchedProbe = "const loadedModule = require('${normalizedFileName}'); JSON.stringify(require('node:util').types.isModuleNamespaceObject(loadedModule) ? [] : Object.keys(loadedModule))";
const source = readFileSync(filePath, 'utf8');

if (!source.includes(patchedProbe)) {
  if (!source.includes(originalProbe)) {
    throw new Error('Could not locate the legacy Snowpack export probe.');
  }
  writeFileSync(filePath, source.replace(originalProbe, patchedProbe));
}
