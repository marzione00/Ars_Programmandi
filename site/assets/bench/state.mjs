// The state that the modules of the bench share, and the elements that more than one of them uses.
// A module that alone changes a value keeps it for itself and exports it.
import { it } from '../common/i18n.mjs';
import { PROFILES, cleanIde, cleanRegistry } from './record.mjs';

/** What the modules of the bench change together. */
export const bench = {
  /** The saved work has been read: the page answers to the commands. */
  initialized: false,

  /** The engine of R, null before it starts and after it is closed. */
  webR: null,
  /** The engine answers: scripts can run. */
  ready: false,
  /** An operation started by exclusive() or fileOperation() is under way. */
  busy: false,
  /** The local data are being erased: nothing may be written any more. */
  purging: false,
  /** Another project is being opened, renamed or deleted. */
  projectChanging: false,

  /** The person asked not to save anything in the browser. */
  sessionOnly: false,
  /** Another tab of the bench saves the work; this one only reads. */
  savedElsewhere: false,

  /** Scripts, notebook, preferences and checkpoints of the project: see cleanIde(). */
  ide: cleanIde(),
  /** Id of the script in the editor. */
  activeScript: it`analisi.R`,
  /** The list of the projects: see cleanRegistry(). */
  registry: cleanRegistry(),
  activeProject: 'initial',

  /** Files of the project, by path, as they are kept in the browser. */
  localFiles: new Map(),
  /** The files of the project have been copied into the file system of R. */
  filesReady: false,
  /** Folder of the project that receives the next files chosen from the device. */
  pendingFolder: '',

  /** Packages of this session: {name, version, state}. */
  installed: [],
  /** Names of the packages that the project had when it was saved. */
  restoredPackages: [],
  /** Packages that can be installed, once the catalogue has been read. */
  catalog: [],

  /** Canvases kept in the gallery, the one on the screen and the pixels of all of them. */
  plots: [],
  plotIndex: -1,
  plotPixels: 0,
  /** The plot that the next statement of the console can go on drawing: a canvas of the gallery. */
  openPlot: null,

  /** Table in the data viewer: R filters and orders the whole object, then sends one bounded page. */
  viewerName: '',
  viewerRows: [],
  viewerHead: [],
  viewerData: null,

  /** Statements typed in the console. */
  history: [],
  historyIndex: 0,
};

export const $ = id => document.getElementById(id);
export const editor = $('editor');
export const nameField = $('script-name');
export const consoleInput = $('console-input');
export const enc = new TextEncoder();
export const dec = new TextDecoder();
export const profile = () => PROFILES[bench.ide.profile];
