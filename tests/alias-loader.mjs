import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';

// Node's type stripping runs the same TypeScript helpers as the application.
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    const base = resolvePath('src', specifier.slice(2));
    for (const suffix of ['.ts', '.tsx', '/index.ts']) {
      if (existsSync(base + suffix)) return nextResolve(pathToFileURL(base + suffix).href, context);
    }
  }
  return nextResolve(specifier, context);
}
