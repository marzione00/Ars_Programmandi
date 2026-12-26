// The laboratory runs in a page of its own, or in the window of the author's site. Any other page that shows it inside
// itself is refused: it could lead the reader to press something without knowing it.
//
// The question is sent to the two addresses of the site, and the browser delivers a message only to the origin it is
// meant for; the reply counts when it comes from the page around this one and from one of those origins. Asking works in
// every browser, while the address of the page around is hidden when it belongs to another site.
const PORTALS = ['https://marzione00.github.io', 'https://www.mdctopologicalmanifolds.it'];
const PATIENCE = 3000;

/** True when the page stands on its own, or when the author's site is showing it. */
export function admitted(self = window) {
  if (self.top === self.self) return Promise.resolve(true);
  if (self.parent !== self.top) return Promise.resolve(false);
  return new Promise(resolve => {
    const settle = answer => {
      clearTimeout(limit);
      self.removeEventListener('message', reply);
      resolve(answer);
    };
    const reply = event => {
      if (event.source === self.parent && PORTALS.includes(event.origin) && event.data === 'mdc:portal')
        settle(true);
    };
    const limit = setTimeout(settle, PATIENCE, false);
    self.addEventListener('message', reply);
    for (const portal of PORTALS) self.parent.postMessage('mdc:module', portal);
  });
}
