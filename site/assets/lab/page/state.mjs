// What the parts of the page of a language share: the language, its engine, the open project, what is running.
import { $ } from '../../common/dom.mjs';
import { LAST_KEY, languageOf, loadLanguage } from '../languages/index.mjs';
import { Recorder } from '../trace/recording.mjs';

/** The parts of the page. Each one is created once, by main.mjs or by the module that uses it. */
export const lab = {
  /** @type {import('../project/project.mjs').Project} */
  project: null,
  /** @type {import('../project/store.mjs').Saver} */
  saver: null,
  /** @type {import('./editor.mjs').Editor} */
  editor: null,
  /** @type {import('./output.mjs').OutputView} */
  output: null,
  /** @type {import('../lessons/study.mjs').Study} */
  study: null,
  /** @type {import('../lessons/gallery.mjs').Gallery} */
  gallery: null,
  /** The drawing of a run one step at a time: a MachineView for assembly, a TraceView for the others. */
  machineView: null,
};

/** What the address asks for: the language, and possibly a lesson. */
export const asked = new URLSearchParams(location.search);
/** The entry of the language in the list of languages/index.mjs, undefined when the address has none. */
export const info = languageOf(asked.get('language') ?? asked.get('linguaggio'));

/** The language as its own module describes it. */
export let language;
/** @type {import('../engines/worker-engine.mjs').WorkerEngine} */
export let engine;
/**
 * Who goes through a program one step at a time: the simulator of the processor, or the recorder that stands
 * in front of an engine. An ordinary run of the languages with a recorder does not pass through it.
 */
export let tracer = null;

/** Loads the language of the page. main.mjs waits for it before it connects any part. */
export async function loadPageLanguage() {
  try {
    localStorage.setItem(LAST_KEY, info.id);
  } catch {
    /* the browser keeps nothing: the entry page will not remember the language */
  }
  language = await loadLanguage(info.id);
  engine = language.engine();
  tracer = language.debug ? engine : language.trace ? new Recorder(engine) : null;
}

/** What is happening on the page. */
export const state = {
  running: false,
  /** A run one step at a time is waiting for the next command. */
  paused: false,
  /** The steps follow one another by themselves. */
  watching: false,
  /** The width of the drawing has been chosen by the user. */
  sized: false,
  /** The exercises met so far, by the folder of their files. */
  exercises: new Map(),
  /** The file in the editor. */
  shown: '',
  /** The program of the last run, to which its messages refer. */
  source: '',
  /** The breakpoints of the files that are not in the editor. */
  stops: new Map(),
  /** What the engine says it is doing. */
  phase: '',
  /** Where the keyboard was before the run. */
  focus: null,
};
export const message = error => (error instanceof Error ? error.message : String(error));
export const say = (text, error = false) => {
  $('status').textContent = text;
  $('status').dataset.error = String(error);
};
