// The two arrangements of the drawing of the machine, and the measures that its parts share.
import { it } from '../../common/i18n.mjs';

// Two arrangements: side by side, and one above the other for a phone or a narrow panel.
export const WIDE = {
  width: 880,
  height: 492,
  chip: [648, 14, 1],
  trunk: 398,
  port: [50, 250],
  side: 'right',
  slab: { x: 74, k: 1 },
  plates: {
    istruzioni: { x: 150, y: 14, w: 226, rows: 6 },
    dati: { x: 150, y: 186, w: 226, rows: 5 },
    stack: { x: 150, y: 342, w: 226, rows: 6 },
  },
  chars: 25,
  screen: [748, 398, 1.04],
  text: [13, 16, 5],
  formula: { x: 424, y: 384, w: 262 },
  ground: 474,
  names: [
    ['RAM', 12, 146],
    [it`istruzioni e dati insieme`, 12, 161, true],
    ['CPU', 446, 44],
    ['bus', 406, 330, true],
  ],
};
export const TALL = {
  width: 400,
  height: 496,
  chip: [212, 196, 0.82],
  trunk: 10,
  port: [0, 190],
  side: 'left',
  slab: { x: 346, k: 0.62 },
  plates: {
    istruzioni: { x: 26, y: 4, w: 262, rows: 4 },
    dati: { x: 26, y: 88, w: 180, rows: 4, plain: true, chars: 19 },
    stack: { x: 212, y: 88, w: 184, rows: 4, plain: true, below: 176, chars: 20 },
  },
  chars: 29,
  screen: [316, 446, 0.6],
  text: [9, 24, 3],
  formula: { x: 4, y: 452, w: 226 },
  ground: 442,
  names: [
    ['CPU', 24, 226],
    ['RAM', 330, 80],
  ],
};
export const ROW = 18;
export const LANE = 165;
export const TOP = 16;
