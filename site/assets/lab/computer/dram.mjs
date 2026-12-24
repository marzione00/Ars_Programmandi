// Where a block of 64 bytes is inside the RAM. Two modules of 16 GiB as they are today: each has two
// independent channels, each channel 32 banks, each bank 65,536 rows of 4 KiB. Every controller mixes the bits
// in its own way; here they are taken in order, so that they can be followed.
export const FIELDS = [
  ['riga', 19, 16],
  ['banco', 14, 5],
  ['colonna', 8, 6],
  ['canale', 6, 2],
  ['byte', 0, 6],
];
export const TIMES = { aperta: 14, chiusa: 28, altra: 42 };

// The model of the languages that do not show their addresses keeps names, objects and constants in areas far
// from each other (see levels.mjs). In the RAM each area has its own gibibytes.
export function physical(address) {
  const at = BigInt(address);
  const area = at >> 44n;
  return [1n, 2n, 4n].includes(area) ? (at & ((1n << 44n) - 1n)) + (area << 31n) : at;
}
export const locate = address => {
  const at = physical(address);
  return Object.fromEntries(
    FIELDS.map(([name, from, size]) => [name, Number((at >> BigInt(from)) & ((1n << BigInt(size)) - 1n))]),
  );
};

// Each bank keeps the last row that has been read in its amplifiers: the next reading of the same row does not
// wait for the cells.
export class Rows {
  constructor() {
    this.held = new Map();
    this.last = null;
    this.found = { aperta: 0, chiusa: 0, altra: 0 };
  }
  open(block) {
    const { canale, banco, riga } = locate(BigInt(block) * 64n);
    const bank = canale * 32 + banco;
    const held = this.held.get(bank);
    const state = held === undefined ? 'chiusa' : held === riga ? 'aperta' : 'altra';
    this.held.set(bank, riga);
    this.last = block;
    this.found[state]++;
    return state;
  }
}
