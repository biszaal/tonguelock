import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Trademarked or overcrowded names that must not ship in the product copy. */
const BANNED = [/taboo/i, /heads[\s-]?up/i, /charades/i];

const ROOTS = ['app', 'src/ui', 'src/share', 'src/session', 'src/content', 'site'];

export function findBannedCopy(rootDir: string): string[] {
  const files = [
    join(rootDir, 'app.json'),
    join(rootDir, 'eas.json'),
    join(rootDir, 'package.json'),
    join(rootDir, 'README.md'),
    join(rootDir, 'docs/STORE_LISTING.md'),
    join(rootDir, 'docs/STORE_COPY.md'),
    join(rootDir, 'docs/DEVICE_TEST_CHECKLIST.md'),
  ];
  for (const folder of ROOTS) {
    collect(join(rootDir, folder), files);
  }

  const hits: string[] = [];
  for (const file of files) {
    let text = '';
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    for (const pattern of BANNED) {
      if (pattern.test(text)) hits.push(`${file} matches ${pattern}`);
    }
  }
  return hits;
}

function collect(dir: string, into: string[]): void {
  let entries: string[] = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const entry of entries) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) collect(path, into);
    else if (/\.(tsx?|json|md|html)$/.test(entry)) into.push(path);
  }
}
