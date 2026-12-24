// The copy of the work in the browser: one record for each language. Only one tab saves a language at a
// time; the others say so, and can take the place of the first.
import { it } from '../../common/i18n.mjs';

const DATABASE = 'Laboratorio-linguaggi-v1';
const STORE = 'progetti';
const REQUEST = 'lab-salvataggio-richiesto';
const DRAFT = 'lab-bozza-';
const ERASED = 'lab-cancellato';
let opened;
function database() {
  return (opened ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => {
      request.result.onversionchange = () => {
        request.result.close();
        opened = undefined;
      };
      resolve(request.result);
    };
    request.onerror = () => {
      opened = undefined;
      reject(request.error);
    };
  }));
}
async function transact(mode, action) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = transaction.onabort = () =>
      reject(transaction.error ?? Error(it`Salvataggio interrotto.`));
  });
}
export const read = language => transact('readonly', store => store.get(language));
export async function eraseAll() {
  await transact('readwrite', store => store.clear());
  for (const key of Object.keys(localStorage)) if (key.startsWith(DRAFT)) localStorage.removeItem(key);
  // The other tabs still have the files in memory: they close their copy instead of saving it again.
  localStorage.setItem(ERASED, String(Date.now()));
  localStorage.removeItem(ERASED);
}
// The text of the editor when the page closed before the database could save it: {path,text}, once.
export function takeDraft(language) {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT + language));
    localStorage.removeItem(DRAFT + language);
    return typeof draft?.path === 'string' && typeof draft.text === 'string' ? draft : null;
  } catch {
    return null;
  }
}

export class Saver {
  #timer = null;
  #release = null;
  #last = Promise.resolve();
  #pending = false;
  #queue = null;
  // state(): the value to save; draft(): the text of the editor, {path,text}; changed({saved,error,
  // elsewhere,free}) is called when something happens.
  constructor(language, { state, draft, changed }) {
    this.language = language;
    this.state = state;
    this.draft = draft;
    this.changed = changed;
    this.elsewhere = false;
    this.closed = false;
    addEventListener('storage', event => {
      if (event.key === REQUEST && event.newValue?.startsWith(language + ':')) this.#yield();
    });
    addEventListener('storage', event => {
      if (event.key === ERASED && event.newValue) {
        this.closed = true;
        this.changed({ erased: true });
      }
    });
    // A page that closes does not wait for the database: the last changes also go where writing is immediate.
    addEventListener('pagehide', () => {
      if (this.#pending) {
        this.#keepDraft();
        this.now();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.#pending) this.now();
    });
  }
  #keepDraft() {
    if (this.elsewhere || this.closed) return;
    try {
      localStorage.setItem(DRAFT + this.language, JSON.stringify(this.draft()));
    } catch {
      /* full or not available: the database is still tried */
    }
  }
  // Takes the right to save, waiting a moment for a tab that is closing.
  async claim(wait = 1500) {
    if (!navigator.locks) return true;
    const mine = await new Promise(resolve =>
      navigator.locks
        .request(DATABASE + ':' + this.language, { signal: AbortSignal.timeout(wait) }, () => {
          resolve(true);
          return new Promise(release => {
            this.#release = release;
          });
        })
        .catch(() => resolve(false)),
    );
    this.elsewhere = !mine;
    if (!mine) this.#wait();
    return mine;
  }
  // The turn of this tab comes when the other one closes: the page is told, and decides what to keep.
  #wait() {
    if (this.#queue || !navigator.locks) return;
    this.#queue = new AbortController();
    navigator.locks
      .request(DATABASE + ':' + this.language, { signal: this.#queue.signal }, () => {
        this.#queue = null;
        if (this.closed) return undefined;
        const held = new Promise(release => {
          this.#release = release;
        });
        this.changed({ free: true });
        return held;
      })
      .catch(() => {});
  }
  resume() {
    this.elsewhere = false;
    this.schedule();
  }
  async takeOver() {
    this.#queue?.abort();
    this.#queue = null;
    try {
      localStorage.setItem(REQUEST, this.language + ':' + Date.now() + Math.random());
      localStorage.removeItem(REQUEST);
    } catch {}
    for (let i = 0; i < 4; i++) if (await this.claim()) return true;
    return false;
  }
  async #yield() {
    if (!this.#release || this.closed) return;
    const release = this.#release;
    this.#release = null;
    await this.now();
    this.elsewhere = true;
    this.changed({ elsewhere: true });
    release();
    setTimeout(() => this.#wait(), 3000); // after the tab that asked has taken its place
  }
  schedule() {
    if (this.elsewhere || this.closed) return;
    this.#pending = true;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.now(), 400);
  }
  now() {
    clearTimeout(this.#timer);
    this.#pending = false;
    if (this.elsewhere || this.closed) return Promise.resolve(false);
    return (this.#last = this.#last
      .catch(() => {})
      .then(() => {
        const value = this.state();
        return transact('readwrite', store =>
          store.put({ ...value, stamp: (this.stamp = crypto.randomUUID()) }, this.language),
        );
      })
      .then(
        () => {
          if (!this.#pending)
            try {
              localStorage.removeItem(DRAFT + this.language);
            } catch {}
          this.changed({ saved: true });
          return true;
        },
        error => {
          this.changed({ error });
          return false;
        },
      ));
  }
}
