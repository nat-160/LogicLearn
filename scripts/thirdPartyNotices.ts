/**
 * The license notices LogicLearn has to pass on, as one text file in the built site
 * (third-party-notices.txt, linked from the home page).
 *
 * The site's script is minified, which strips the copyright comments of the packages
 * bundled into it (React, React Flow and the rest). Their licenses, and the OpenDyslexic
 * font's, ask for the notice to travel with every copy, so the build writes them all out
 * here instead. The list is worked out from package.json, so a new package is included
 * without anyone remembering to add it.
 *
 * The build stops if a shipped package has no license text, or a license that isn't on
 * the list below: LogicLearn is MIT, and must not pick up code with conditions the
 * author hasn't agreed to (CLAUDE.md: nothing from GPL projects).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';

export const NOTICES_FILE = 'third-party-notices.txt';

/** Licenses that only ask for their notice to be kept, which this file does. */
const ALLOWED_LICENSES = new Set([
  'MIT',
  'ISC',
  '0BSD',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'Apache-2.0',
  'OFL-1.1', // the font; it stays under its own license
]);

const LICENSE_FILE = /^(licen[cs]e|copying|notice)/i;

interface PackageJson {
  name: string;
  version: string;
  license?: unknown;
  homepage?: string;
  dependencies?: Record<string, string>;
}

interface Notice {
  name: string;
  version: string;
  license: string;
  text: string;
}

const readPackage = (dir: string) =>
  JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as PackageJson;

/** Where `name` is installed, looking the way Node does: here first, then each folder up. */
function findPackage(name: string, from: string): string {
  for (let dir = from; ; dir = dirname(dir)) {
    const candidate = join(dir, 'node_modules', name);
    if (existsSync(join(candidate, 'package.json'))) return candidate;
    if (dirname(dir) === dir) throw new Error(`${NOTICES_FILE}: ${name} is not installed`);
  }
}

/** Every package that ends up in the site: package.json's dependencies, and theirs. */
export function collectNotices(root: string): Notice[] {
  const found = new Map<string, Notice>();
  const visit = (name: string, from: string) => {
    const dir = findPackage(name, from);
    const pkg = readPackage(dir);
    const key = `${pkg.name}@${pkg.version}`;
    if (found.has(key)) return;
    // Type declarations hold no code that runs, so nothing of them is in the site.
    const typesOnly = pkg.name.startsWith('@types/');
    if (!typesOnly) {
      const license = typeof pkg.license === 'string' ? pkg.license : '';
      if (!ALLOWED_LICENSES.has(license)) {
        throw new Error(
          `${NOTICES_FILE}: ${key} has the license "${license || 'unknown'}", which is not ` +
            'on the list in scripts/thirdPartyNotices.ts. Check that LogicLearn may ship it.',
        );
      }
      const file = readdirSync(dir)
        .sort()
        .find((f) => LICENSE_FILE.test(f));
      if (!file) throw new Error(`${NOTICES_FILE}: ${key} has no license file to include`);
      const text = readFileSync(join(dir, file), 'utf8').replace(/\r\n/g, '\n').trim();
      found.set(key, { name: pkg.name, version: pkg.version, license, text });
    }
    for (const dependency of Object.keys(pkg.dependencies ?? {})) visit(dependency, dir);
  };
  for (const name of Object.keys(readPackage(root).dependencies ?? {})) visit(name, root);
  return [...found.values()].sort(
    (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
  );
}

const RULE = '-'.repeat(78);

/** The whole file: LogicLearn's own license first, then each package's. */
export function noticesText(root: string): string {
  const own = readPackage(root);
  const ownLicense = readFileSync(join(root, 'LICENSE'), 'utf8').trim();
  const parts = [
    `LogicLearn ${own.version}`,
    own.homepage ?? '',
    '',
    'LogicLearn, its lessons and its teacher guide are released under the MIT License:',
    '',
    ownLicense,
    '',
    RULE,
    '',
    'LogicLearn is built with the open-source software and the font listed below. Each',
    'one is followed by its own license.',
  ];
  for (const notice of collectNotices(root)) {
    parts.push(
      '',
      RULE,
      '',
      `${notice.name} ${notice.version} (${notice.license})`,
      '',
      notice.text,
    );
  }
  return parts.join('\n') + '\n';
}

/** Adds the notices file to every build, and serves it from the dev server too. */
export function thirdPartyNotices(): Plugin {
  let root = '';
  return {
    name: 'logiclearn:third-party-notices',
    configResolved(config) {
      root = config.root;
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: NOTICES_FILE, source: noticesText(root) });
    },
    configureServer(server) {
      server.middlewares.use(`/${NOTICES_FILE}`, (_request, response) => {
        response.setHeader('Content-Type', 'text/plain; charset=utf-8');
        response.end(noticesText(root));
      });
    },
  };
}
