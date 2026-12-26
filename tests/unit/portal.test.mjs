// Which pages may show the laboratory inside themselves: only the author's site, at its two addresses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { admitted } from '../../site/assets/common/portal.mjs';

/** A page around this one, of the given origin, that answers as told. */
function framed(origin, answer, { deeper = false } = {}) {
  const target = new EventTarget();
  const asked = [];
  const parent = {
    postMessage(message, to) {
      asked.push([message, to]);
      if (answer && to === origin) queueMicrotask(() => answer(self, parent));
    },
  };
  const self = {
    parent,
    top: deeper ? {} : parent,
    addEventListener: (...all) => target.addEventListener(...all),
    removeEventListener: (...all) => target.removeEventListener(...all),
    say: fields => target.dispatchEvent(Object.assign(new Event('message'), fields)),
  };
  self.self = self;
  return { self, asked };
}
const yes = origin => (self, parent) => self.say({ source: parent, origin, data: 'mdc:portal' });
const portals = ['https://marzione00.github.io', 'https://www.mdctopologicalmanifolds.it'];

test('a page of its own starts at once, without asking anybody', async () => {
  const self = {};
  self.top = self.self = self;
  assert.equal(await admitted(self), true);
});

test('the author’s site is admitted from both its addresses, and only they are asked', async () => {
  for (const origin of portals) {
    const { self, asked } = framed(origin, yes(origin));
    assert.equal(await admitted(self), true, origin);
    assert.deepEqual(
      asked,
      portals.map(to => ['mdc:module', to]),
    );
  }
});

test('any other page is refused, whatever it says', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const cases = {
    silent: framed('https://esempio.invalid'),
    foreign: framed(portals[0], (self, parent) =>
      self.say({ source: parent, origin: 'https://esempio.invalid', data: 'mdc:portal' }),
    ),
    alike: framed(portals[0], (self, parent) =>
      self.say({ source: parent, origin: portals[0] + '.esempio.invalid', data: 'mdc:portal' }),
    ),
    another: framed(portals[0], self => self.say({ source: {}, origin: portals[0], data: 'mdc:portal' })),
    wrong: framed(portals[0], (self, parent) =>
      self.say({ source: parent, origin: portals[0], data: 'altro' }),
    ),
  };
  for (const [name, { self }] of Object.entries(cases)) {
    const answer = admitted(self);
    await Promise.resolve();
    t.mock.timers.tick(3000);
    assert.equal(await answer, false, name);
  }
  assert.equal(
    await admitted(framed(portals[0], yes(portals[0]), { deeper: true }).self),
    false,
    'two pages around',
  );
});
