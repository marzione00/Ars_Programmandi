// A desktop computer: the motherboard with its processor, two modules of memory, a disk, the chipset and a
// graphics card, and around it the power supply, the monitor and the keyboard.
import { it } from '../../common/i18n.mjs';
import { prism } from '../drawing/draw.mjs';
import { Ground } from './solids.mjs';

export function tower() {
  const g = new Ground();
  const Z = g.level;
  const { at, parts } = g;
  g.monitor(-130, 90, 420, 26, 214);
  g.board(600, 440);
  g.copper('c-ram', 13, k => [
    [350, 104 + k * 11.5],
    [372 + k * 1.5, 104 + k * 11.5],
    [388 + k * 1.5, 88 + k * 17],
    [506, 88 + k * 17],
  ]);
  g.copper('c-pcie', 8, k => [
    [286 + k * 5.5, 258],
    [286 + k * 5.5, 402],
  ]);
  g.copper('c-ssd', 4, k => [
    [350, 222 + k * 6],
    [540, 222 + k * 6],
  ]);
  g.copper('c-dmi', 4, k => [
    [334 + k * 5, 258],
    [334 + k * 5, 320 - k * 5],
    [352 + k * 5, 338 - k * 5],
    [352 + k * 5, 372 + k * 5],
    [424, 372 + k * 5],
  ]);
  g.copper('c-usb', 2, k => [
    [452 + k * 5, 410],
    [452 + k * 5, 440],
  ]);
  g.copper('c-spi', 3, k => [
    [494, 368 + k * 5],
    [546, 368 + k * 5],
  ]);
  g.copper('c-power', 5, k => [
    [580, 74 + k * 9],
    [540 - k * 4, 74 + k * 9],
    [540 - k * 4, 26 + k * 4],
    [262 + k * 5, 26 + k * 4],
    [262 + k * 5, 44],
  ]);
  g.copper('c-vrm', 12, k => [
    [190 + k * 13, 56],
    [190 + k * 13, 94],
  ]);
  g.copper('c-clock', 1, () => [
    [372, 318],
    [340, 318],
    [340, 258],
  ]);
  // The connectors at the back, the regulators of the voltage with their coils.
  for (const [y, d, h] of [
    [56, 48, 36],
    [112, 40, 34],
    [160, 34, 16],
    [200, 44, 34],
  ])
    g.box(null, -6, y, Z, 40, d, h, 'dark');
  g.boxes(
    'vrm',
    'gold',
    Array.from({ length: 7 }, (_, k) => [184 + k * 23, 42, Z, 17, 17, 15]),
  );
  for (let k = 0; k < 7; k++) g.box(null, 140, 100 + k * 22, Z, 15, 15, 13, 'dark');
  // The processor without its lid.
  g.box(null, 172, 84, Z, 186, 182, 5, 'dark');
  g.box('cpu', 180, 92, Z + 5, 170, 166, 5, 'socket');
  {
    const z = Z + 14;
    const core = (id, x, y, main) => {
      const node = g.box(id, x, y, z, 46, 44, 9, 'core' + (main ? ' main' : ''));
      node.append(
        g.wire('fine', [
          [x + 4, y + 30, z + 9],
          [x + 42, y + 30, z + 9],
        ]),
      );
      return node;
    };
    g.box(null, 192, 104, Z + 10, 146, 142, 4, 'die');
    core(null, 196, 108);
    core('core', 250, 108, true);
    g.box('l3', 196, 158, z, 100, 36, 7, 'cachepart');
    core(null, 196, 200);
    core(null, 250, 200);
    parts.l1 = g.box('l1', 254, 112, z + 9, 16, 16, 6, 'near');
    parts.l2 = g.box('l2', 274, 112, z + 9, 18, 24, 5, 'near');
    g.box('mc', 304, 108, z, 14, 136, 7, 'iobar');
    g.box('io', 322, 108, z, 12, 136, 5, 'iobar dim');
  }
  // Four slots and two modules.
  for (const x of [404, 436, 468, 500]) g.box(null, x - 2, 54, Z, 12, 276, 7, 'dark');
  const module = (id, x) => {
    const node = g.box(id, x, 58, Z + 7, 7, 268, 54, 'module');
    for (let k = 0; k < 8; k++) {
      const y = 66 + k * 32 + (k > 3 ? 6 : 0);
      node.append(
        g.flat('chip', [
          [x + 7, y, Z + 20],
          [x + 7, y + 23, Z + 20],
          [x + 7, y + 23, Z + 50],
          [x + 7, y, Z + 50],
        ]),
      );
    }
    node.append(
      g.wire('contacts', [
        [x + 7, 326, Z + 11],
        [x + 7, 58, Z + 11],
      ]),
    );
  };
  module('ram', 436);
  module(null, 500);
  g.box(null, 528, 112, Z, 30, 14, 8, 'dark');
  g.box('ssd', 531, 126, Z + 3, 24, 170, 3, 'module').append(
    ...[
      [134, 30],
      [172, 22],
      [202, 38],
      [248, 38],
    ].flatMap(([y, w]) => prism(at, 534, y, Z + 6, 18, w, 4)),
  );
  g.box('chipset', 424, 344, Z, 68, 66, 8, 'socket').append(
    ...Array.from({ length: 6 }, (_, k) => prism(at, 430 + k * 10, 350, Z + 8, 5, 54, 8)).flat(),
  );
  g.box('flash', 548, 362, Z, 24, 18, 6, 'chipbox');
  g.group(
    null,
    'dark',
    g.ring([566, 410, Z], 15, 'side-l'),
    g.ring([566, 410, Z + 5], 15, 'top'),
    g.onTop([560, 412, Z + 5], '+', 12),
  );
  g.box('clock', 374, 310, Z, 26, 14, 8, 'chipbox');
  g.box(null, 578, 62, Z, 14, 68, 20, 'dark');
  g.box(null, 440, 428, Z, 28, 8, 10, 'dark');
  g.box(null, 36, 398, Z, 304, 12, 8, 'dark');
  g.box('gpu', 34, 393, Z + 8, 306, 18, 80, 'card').append(
    ...[112, 232].flatMap(x => g.fan([x, 411, Z + 48], 32, 9, true)),
    g.flat('chip', [
      [288, 411, Z + 26],
      [330, 411, Z + 26],
      [330, 411, Z + 72],
      [288, 411, Z + 72],
    ]),
  );
  g.cable('c-video', [34, 402, 40], [-50, 402, 44], [-70, 350, -60], [-132, 300, 24]);
  g.box('psu', 664, 40, -10, 118, 112, 96, 'card').append(...g.fan([723, 96, 86], 40, 8));
  g.cable('c-mains', [664, 96, 34], [640, 96, 34], [616, 96, 18], [592, 96, 22]);
  g.cable('c-key', [454, 438, 16], [454, 466, 22], [454, 486, -14], [454, 512, -2]);
  g.keyboard(330, 512, -10);

  const toRam = [
    [318, 176, 34],
    [352, 176, 12],
    [380, 180, 12],
    [396, 190, 12],
    [439, 190, 12],
    [439, 190, 46],
  ];
  const chip = [
    [454, 376, 28],
    [424, 376, 11],
    [358, 376, 11],
    [358, 336, 11],
    [338, 316, 11],
    [338, 260, 11],
    [328, 220, 30],
  ];
  const disk = [
    [543, 231, 18],
    [528, 231, 11],
    [352, 231, 11],
    [328, 226, 30],
  ];
  return {
    ground: g,
    full: [98, 128, 1204, 930],
    ghz: 4,
    // name, where it is, where its plate stands in the whole view, what it is.
    labels: {
      cpu: [it`Processore`, [250, 130, 40], [718, 304], it`quattro nuclei`],
      ram: ['RAM', [440, 64, 70], [992, 420], it`canale A, 16 GiB`],
      gpu: [it`Scheda grafica`, [60, 412, 50], [148, 772], it`disegna i punti`],
      ssd: [it`Disco SSD`, [543, 286, 20], [930, 792], it`NVMe, 4 corsie`],
      chipset: ['Chipset', [480, 404, 22], [768, 948], it`USB, suono, rete`],
      flash: ['Firmware', [568, 372, 16], [900, 876], 'UEFI, 32 MiB'],
      vrm: [it`Regolatori`, [300, 44, 26], [810, 380], it`da 12 V a 1,1 V`],
      psu: [it`Alimentatore`, [723, 60, 86], [1120, 520], it`da 230 V a 12 V`],
      monitor: [it`Schermo`, [-130, 130, 186], [424, 210], it`60 immagini al secondo`],
      keyboard: [it`Tastiera`, [400, 600, 2], [270, 966], 'USB'],
    },
    routes: {
      inside: [
        [262, 120, 38],
        [284, 124, 37],
        [262, 128, 38],
      ],
      coreL2: [
        [262, 120, 42],
        [284, 124, 41],
      ],
      l2Core: [
        [284, 124, 41],
        [262, 120, 42],
      ],
      coreL3: [
        [262, 120, 38],
        [262, 170, 34],
      ],
      l3Core: [
        [246, 176, 34],
        [262, 120, 38],
      ],
      l3Mc: [
        [270, 176, 34],
        [311, 176, 34],
      ],
      mcRam: toRam,
      ramL3: [...toRam.toReversed(), [311, 176, 34], [246, 176, 34]],
      ramMc: toRam.toReversed(),
      coreIo: [
        [284, 128, 40],
        [328, 190, 30],
      ],
      ioCore: [
        [328, 190, 30],
        [284, 128, 40],
      ],
      ioRam: [[328, 190, 30], ...toRam.slice(1)],
      cpuGpu: [
        [311, 230, 30],
        [306, 262, 11],
        [306, 400, 11],
        [306, 402, 60],
      ],
      gpuMon: [
        [60, 402, 46],
        [34, 402, 40],
        [-14, 400, 33],
        [-52, 372, 4],
        [-92, 338, -8],
        [-122, 310, 4],
        [-132, 300, 24],
        [-130, 300, 46],
      ],
      keyUsb: [
        [450, 545, 8],
        [454, 512, 2],
        [454, 470, 2],
        [454, 436, 14],
        [454, 410, 18],
      ],
      usbCpu: chip,
      cpuUsb: chip.toReversed(),
      cpuDisk: disk.toReversed(),
      diskRam: [...disk.slice(0, 3), [328, 214, 30], [311, 176, 34], ...toRam.slice(1)],
      ramDisk: [
        ...toRam.toReversed().slice(0, -1),
        [311, 176, 34],
        [328, 214, 30],
        ...disk.toReversed().slice(1),
      ],
      diskCpu: [...disk.slice(0, 3), [328, 214, 30], [284, 128, 40]],
      mains: [
        [700, 96, 60],
        [664, 96, 30],
        [592, 96, 30],
        [576, 96, 11],
        [532, 96, 11],
        [532, 34, 11],
        [270, 34, 11],
        [262, 50, 24],
      ],
      vrmCpu: [
        [262, 50, 24],
        [262, 94, 11],
        [262, 120, 38],
      ],
      flashCpu: [[560, 371, 16], [494, 373, 11], ...chip.slice(0, -1), [300, 190, 30], [284, 128, 40]],
    },
    frames: {
      nucleo: [
        [190, 90],
        [360, 270],
      ],
      memoria: [
        [190, 60],
        [520, 340],
      ],
      schermo: [
        [-150, 60],
        [460, 440],
      ],
      tastiera: [
        [250, 90],
        [560, 610],
      ],
      disco: [
        [190, 60],
        [560, 330],
      ],
      corrente: [
        [180, 10],
        [780, 200],
      ],
      firmware: [
        [230, 90],
        [590, 420],
      ],
    },
  };
}
