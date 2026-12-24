// Where the files are: the published site in site/, everything else beside it.
import { existsSync, readFileSync } from 'node:fs';
export const ROOT = new URL('../../', import.meta.url);
export const SITE = new URL('site/', ROOT);
export const place = path => new URL(path, existsSync(new URL(path, SITE)) ? SITE : ROOT);
export const read = path => readFileSync(place(path), 'utf8');

/** Runs an action while fetch reads the files of the site, as the server of the page would do. */
export async function withFiles(action) {
  const before = globalThis.fetch;
  globalThis.fetch = async address => new Response(readFileSync(new URL(address)));
  try {
    return await action();
  } finally {
    globalThis.fetch = before;
  }
}
