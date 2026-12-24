// The copy of the site that works without network: sw.js looks after it. The pages of the laboratories and the English
// ones are kept when they are opened. On the first visit the service worker arrives after the files of such a
// page: it is told which ones to keep, so that the page opens without network from the second visit on.
import { EN } from './i18n.mjs';

export const ROOT = new URL('../../', import.meta.url).href;
export async function offline({ keep = false } = {}) {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  await navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT });
  // The first page of the site in English is not in the shell: any other English page keeps it.
  const urls = [
    ...(EN ? [ROOT + 'en/'] : []),
    ...(navigator.serviceWorker.controller
      ? []
      : [location.href, ...performance.getEntriesByType('resource').map(item => item.name)]),
  ];
  if (!keep || !urls.length) return;
  const worker = await navigator.serviceWorker.ready;
  worker.active?.postMessage({ type: 'lab-r:keep', urls });
}
