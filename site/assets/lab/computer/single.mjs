// A single-board computer with an ARM processor: cores, graphics and controllers in one chip, the memory in
// another beside it, a small card in the place of the disk. There are no slots: everything is soldered.
import { it } from '../../common/i18n.mjs';
import { prism } from '../drawing/draw.mjs';
import { Ground } from './solids.mjs';

export function single() {
  const g = new Ground({ level: 8 });
  const Z = g.level;
  const { at, parts } = g;
  g.monitor(-150, 70, 390, 26, 204);
  g.board(560, 360);
  g.copper('c-ram', 12, k => [
    [306, 118 + k * 9],
    [330 + k, 118 + k * 9],
    [338 + k, 114 + k * 10],
    [356, 114 + k * 10],
  ]);
  g.copper('c-hdmi', 5, k => [
    [196 + k * 6, 236],
    [196 + k * 6, 276],
    [170 + k * 6, 300],
    [170 + k * 6, 344],
  ]);
  g.copper('c-ssd', 4, k => [
    [52, 158 + k * 8],
    [120, 158 + k * 8],
    [132, 150 + k * 8],
    [174, 150 + k * 8],
  ]);
  g.copper('c-pcie', 4, k => [
    [286 + k * 5, 236],
    [286 + k * 5, 300 - k * 5],
    [300 + k * 5, 310 - k * 5],
    [398, 310 - k * 5],
  ]);
  g.copper('c-usb', 4, k => [
    [446, 300 - k * 5],
    [470 + k * 5, 300 - k * 5],
    [470 + k * 5, 150 - k * 4],
    [498, 150 - k * 4],
  ]);
  g.copper('c-spi', 2, k => [
    [238 + k * 5, 236],
    [238 + k * 5, 262],
  ]);
  g.copper('c-power', 4, k => [
    [78 + k * 5, 336],
    [78 + k * 5, 300],
  ]);
  g.copper('c-vrm', 6, k => [
    [118, 262 + k * 5],
    [150 - k * 3, 262 + k * 5],
    [150 - k * 3, 216 - k * 3],
    [176, 216 - k * 3],
  ]);
  // Forty pins for whoever builds something, along the far edge.
  g.box(null, 60, 12, Z, 260, 24, 6, 'dark');
  g.boxes(
    null,
    'gold',
    Array.from({ length: 40 }, (_, k) => [
      65 + (k % 20) * 12.8,
      15 + Math.floor(k / 20) * 11,
      Z + 6,
      4,
      4,
      12,
    ]),
  );
  // The card with the system stays in its slot, on the left edge.
  g.box('ssd', -34, 146, Z - 4, 72, 46, 4, 'module').append(
    g.flat('chip', [
      [-28, 152, Z],
      [-4, 152, Z],
      [-4, 186, Z],
      [-28, 186, Z],
    ]),
  );
  g.box(null, 2, 140, Z, 50, 58, 9, 'dark');
  // One chip with the cores, the graphics and the controllers.
  g.box(null, 166, 98, Z, 140, 140, 6, 'dark');
  g.box('cpu', 172, 104, Z + 6, 128, 128, 4, 'socket');
  {
    const z = Z + 14;
    const core = (id, x, y, main) => {
      const node = g.box(id, x, y, z, 34, 34, 8, 'core' + (main ? ' main' : ''));
      node.append(
        g.wire('fine', [
          [x + 4, y + 24, z + 8],
          [x + 30, y + 24, z + 8],
        ]),
      );
      return node;
    };
    g.box(null, 178, 110, Z + 10, 116, 116, 4, 'die');
    core(null, 182, 114);
    core('core', 220, 114, true);
    g.box('l3', 182, 152, z, 72, 18, 6, 'cachepart');
    core(null, 182, 174);
    core(null, 220, 174);
    parts.l1 = g.box('l1', 223, 117, z + 8, 12, 12, 5, 'near');
    parts.l2 = g.box('l2', 238, 117, z + 8, 13, 18, 4, 'near');
    g.box('gpu', 260, 174, z, 30, 48, 8, 'graphic');
    g.box('mc', 276, 114, z, 14, 54, 6, 'iobar');
    g.box('io', 260, 114, z, 11, 54, 5, 'iobar dim');
  }
  g.box('ram', 350, 104, Z, 84, 116, 9, 'module').append(g.onTop([362, 176, Z + 9], 'LPDDR', 15));
  g.box('chipset', 398, 282, Z, 50, 46, 7, 'socket').append(
    ...Array.from({ length: 4 }, (_, k) => prism(at, 404 + k * 10, 287, Z + 7, 5, 36, 5)).flat(),
  );
  g.box('flash', 234, 262, Z, 18, 14, 5, 'chipbox');
  g.box('clock', 140, 82, Z, 20, 12, 6, 'chipbox');
  g.boxes('vrm', 'gold', [
    [70, 258, Z, 48, 42, 8],
    [126, 284, Z, 16, 16, 10],
    [126, 306, Z, 16, 16, 10],
  ]);
  // Connectors: power and two monitors in front, network and USB on the right.
  g.box(null, 66, 334, Z, 38, 30, 13, 'dark');
  for (const x of [160, 222]) g.box(null, x, 338, Z, 34, 28, 12, 'dark');
  g.box(null, 496, 30, Z, 80, 66, 46, 'dark');
  g.box('port', 496, 114, Z, 80, 66, 46, 'dark');
  g.box(null, 488, 214, Z, 86, 74, 42, 'dark');
  for (const y of [38, 122])
    for (const z of [Z + 7, Z + 27])
      g.node.append(
        g.flat('slot', [
          [576, y, z],
          [576, y + 50, z],
          [576, y + 50, z + 12],
          [576, y, z + 12],
        ]),
      );
  g.node.append(
    g.flat('slot', [
      [574, 224, Z + 6],
      [574, 278, Z + 6],
      [574, 278, Z + 34],
      [574, 224, Z + 34],
    ]),
  );
  g.cable('c-video', [178, 366, 12], [178, 470, 20], [-90, 500, -40], [-150, 280, 24]);
  g.cable('c-mains', [86, 364, 12], [86, 410, 14], [86, 430, 0], [86, 462, 8]);
  g.box('psu', 44, 456, -14, 84, 62, 40, 'card');
  g.cable('c-key', [576, 146, 20], [650, 146, 14], [660, 330, -10], [560, 452, 0]);
  g.keyboard(330, 452, -14);

  const toRam = [
    [283, 140, 30],
    [308, 150, 9],
    [336, 160, 9],
    [356, 164, 9],
    [392, 164, 18],
  ];
  const usb = [
    [528, 146, 30],
    [498, 142, 9],
    [478, 146, 9],
    [478, 292, 9],
    [446, 292, 9],
    [424, 304, 16],
    [398, 302, 9],
    [308, 302, 9],
    [294, 290, 9],
    [294, 238, 9],
    [266, 150, 30],
  ];
  const card = [
    [-10, 170, 8],
    [52, 170, 9],
    [120, 170, 9],
    [134, 162, 9],
    [174, 162, 9],
    [262, 150, 30],
  ];
  return {
    ground: g,
    full: [60, 130, 1200, 890],
    ghz: 2.4,
    labels: {
      cpu: [it`Processore`, [238, 128, 34], [716, 316], it`nuclei e grafica insieme`],
      ram: ['RAM', [410, 120, 18], [930, 470], it`saldata, 8 GiB`],
      gpu: [it`Grafica`, [275, 200, 32], [850, 372], it`dentro il processore`],
      ssd: [it`Scheda microSD`, [-20, 160, 6], [250, 400], it`al posto del disco`],
      chipset: [it`Controllore USB`, [424, 304, 16], [790, 858], it`tastiera, rete`],
      flash: [it`Avvio`, [242, 268, 14], [318, 812], it`primo programma`],
      vrm: [it`Regolatori`, [92, 278, 18], [250, 756], it`da 5 V a 0,9 V`],
      psu: [it`Alimentatore`, [86, 480, 28], [170, 868], 'USB-C, 5 V'],
      monitor: [it`Schermo`, [-150, 110, 176], [420, 196], it`60 immagini al secondo`],
      keyboard: [it`Tastiera`, [520, 470, 0], [880, 960], 'USB'],
    },
    routes: {
      inside: [
        [230, 122, 34],
        [245, 126, 34],
        [230, 130, 34],
      ],
      coreL2: [
        [230, 122, 36],
        [245, 126, 36],
      ],
      l2Core: [
        [245, 126, 36],
        [230, 122, 36],
      ],
      coreL3: [
        [232, 126, 34],
        [232, 160, 30],
      ],
      l3Core: [
        [224, 162, 30],
        [232, 126, 34],
      ],
      l3Mc: [
        [240, 162, 30],
        [283, 158, 30],
      ],
      mcRam: toRam,
      ramL3: [...toRam.toReversed(), [283, 160, 30], [224, 162, 30]],
      ramMc: toRam.toReversed(),
      coreIo: [
        [242, 128, 34],
        [266, 140, 30],
      ],
      ioCore: [
        [266, 140, 30],
        [242, 128, 34],
      ],
      ioRam: [[266, 140, 30], ...toRam],
      cpuGpu: [
        [283, 160, 30],
        [276, 180, 32],
      ],
      gpuMon: [
        [270, 210, 32],
        [206, 238, 9],
        [206, 276, 9],
        [180, 300, 9],
        [180, 344, 9],
        [178, 366, 14],
        [150, 430, 8],
        [60, 452, -8],
        [-60, 420, -14],
        [-126, 340, 4],
        [-150, 280, 24],
        [-150, 280, 46],
      ],
      keyUsb: [
        [560, 452, 2],
        [620, 390, -4],
        [640, 280, 2],
        [624, 170, 14],
        [576, 146, 20],
      ],
      usbCpu: usb,
      cpuUsb: usb.toReversed(),
      cpuDisk: card.toReversed(),
      diskRam: [...card, ...toRam],
      ramDisk: [...toRam.toReversed(), ...card.toReversed()],
      diskCpu: [...card, [242, 128, 34]],
      mains: [
        [86, 480, 28],
        [86, 440, 8],
        [86, 364, 14],
        [86, 336, 9],
        [86, 300, 9],
        [92, 278, 18],
      ],
      vrmCpu: [
        [118, 274, 9],
        [144, 272, 9],
        [144, 214, 9],
        [176, 210, 14],
        [230, 134, 34],
      ],
      flashCpu: [
        [242, 268, 14],
        [242, 238, 9],
        [242, 214, 18],
        [230, 134, 34],
      ],
    },
    frames: {
      nucleo: [
        [176, 108],
        [300, 232],
      ],
      memoria: [
        [170, 70],
        [440, 250],
      ],
      schermo: [
        [-150, 60],
        [330, 430],
      ],
      tastiera: [
        [200, 90],
        [640, 540],
      ],
      disco: [
        [-60, 80],
        [440, 250],
      ],
      corrente: [
        [20, 120],
        [320, 520],
      ],
      firmware: [
        [160, 90],
        [320, 300],
      ],
    },
  };
}
