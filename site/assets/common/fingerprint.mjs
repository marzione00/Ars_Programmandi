// SHA-256 of some bytes.
import { it } from './i18n.mjs';

export async function hashBytes(data) {
  if (!globalThis.crypto?.subtle) throw Error(it`SHA-256 richiede HTTPS o localhost.`);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('');
}
