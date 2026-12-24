// Formulas: from the notation of LaTeX, for the part used in the lessons, to MathML.
import { it } from './i18n.mjs';
import { escapeHTML } from './text.mjs';

// Restricted Markdown + mathematical notation. Escaping comes before markup; raw HTML and links are inert.
const GREEK = {
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  sigma: 'σ',
  rho: 'ρ',
  pi: 'π',
  phi: 'φ',
  omega: 'ω',
  Delta: 'Δ',
  Sigma: 'Σ',
  sum: '∑',
  prod: '∏',
  int: '∫',
  infty: '∞',
  times: '×',
  cdot: '·',
  pm: '±',
  leq: '≤',
  geq: '≥',
  neq: '≠',
  approx: '≈',
  bar: '¯',
  zeta: 'ζ',
  eta: 'η',
  iota: 'ι',
  kappa: 'κ',
  nu: 'ν',
  xi: 'ξ',
  tau: 'τ',
  upsilon: 'υ',
  chi: 'χ',
  psi: 'ψ',
  varepsilon: 'ε',
  vartheta: 'ϑ',
  varphi: 'ϕ',
  Gamma: 'Γ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Xi: 'Ξ',
  Pi: 'Π',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',
  le: '≤',
  ge: '≥',
  ne: '≠',
  sim: '∼',
  equiv: '≡',
  propto: '∝',
  ll: '≪',
  gg: '≫',
  to: '→',
  rightarrow: '→',
  leftarrow: '←',
  Rightarrow: '⇒',
  Leftrightarrow: '⇔',
  mapsto: '↦',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cup: '∪',
  cap: '∩',
  emptyset: '∅',
  forall: '∀',
  exists: '∃',
  mid: '∣',
  perp: '⊥',
  partial: '∂',
  nabla: '∇',
  mp: '∓',
  div: '÷',
  ast: '∗',
  circ: '∘',
  ldots: '…',
  dots: '…',
  cdots: '⋯',
  ell: 'ℓ',
  prime: '′',
  lfloor: '⌊',
  rfloor: '⌋',
  lceil: '⌈',
  rceil: '⌉',
  langle: '⟨',
  rangle: '⟩',
};
const NAMED = new Set('log ln exp sin cos tan max min lim det Pr arg sup inf'.split(' '));
export function mathMarkup(tex) {
  if (typeof tex !== 'string' || tex.length > 1000) return '<code>' + escapeHTML(tex) + '</code>';
  let i = 0;
  let steps = 0;
  function group(depth) {
    if (depth > 14 || ++steps > 3000) throw Error(it`Formula troppo complessa`);
    if (tex[i] === '{') {
      i++;
      const s = sequence('}', depth + 1);
      if (tex[i] !== '}') throw Error(it`Gruppo incompleto`);
      i++;
      return '<mrow>' + s + '</mrow>';
    }
    return atom(depth + 1);
  }
  function atom(depth) {
    if (depth > 14 || ++steps > 3000) throw Error(it`Formula troppo complessa`);
    let c = tex[i++];
    if (c === undefined) throw Error(it`Formula incompleta`);
    if (c === '{') {
      i--;
      return group(depth + 1);
    }
    if (c === '\\') {
      const m = tex.slice(i).match(/^[A-Za-z]+/);
      if (!m) {
        const s = tex[i++] ?? '';
        return s === ' ' ? '<mspace width="0.2em"/>' : '<mo>' + escapeHTML(s) + '</mo>';
      }
      i += m[0].length;
      const cmd = m[0];
      if (cmd === 'quad' || cmd === 'qquad')
        return '<mtext>' + (cmd === 'quad' ? '\u2003' : '\u2003\u2003') + '</mtext>';
      if (cmd === 'text' || cmd === 'mathrm') {
        const label = /^\s*\{([^{}]*)\}/.exec(tex.slice(i));
        if (label) {
          i += label[0].length;
          return '<mtext>' + escapeHTML(label[1]) + '</mtext>';
        }
      }
      if (cmd === 'frac') return '<mfrac>' + group(depth + 1) + group(depth + 1) + '</mfrac>';
      if (cmd === 'sqrt') return '<msqrt>' + group(depth + 1) + '</msqrt>';
      if (['bar', 'hat', 'tilde', 'overline', 'widehat', 'vec'].includes(cmd))
        return (
          '<mover>' +
          group(depth + 1) +
          '<mo>' +
          ({ hat: '^', widehat: '^', tilde: '~', vec: '→' }[cmd] ?? '¯') +
          '</mo></mover>'
        );
      if (NAMED.has(cmd)) return '<mtext>' + cmd + '</mtext>';
      if (
        [
          'mathcal',
          'mathbf',
          'mathbb',
          'mathit',
          'boldsymbol',
          'mathsf',
          'displaystyle',
          'textstyle',
        ].includes(cmd)
      )
        return cmd.endsWith('style') ? '<mspace width="0"/>' : group(depth + 1);
      if (Object.hasOwn(GREEK, cmd)) return '<mo>' + GREEK[cmd] + '</mo>';
      if (cmd === 'left' || cmd === 'right') return atom(depth + 1);
      return '<mtext>' + escapeHTML('\\' + cmd) + '</mtext>';
    }
    if (/\d/.test(c)) {
      while (/\d|\./.test(tex[i] ?? '')) c += tex[i++];
      return '<mn>' + escapeHTML(c) + '</mn>';
    }
    if (/[A-Za-z]/.test(c)) return '<mi>' + c + '</mi>';
    if (/\s/.test(c)) return '<mspace width="0.2em"/>';
    return '<mo>' + escapeHTML(c) + '</mo>';
  }
  function sequence(stop, depth) {
    let s = '';
    while (i < tex.length && tex[i] !== stop) {
      let a = atom(depth);
      let sub = null;
      let sup = null;
      while (tex[i] === '_' || tex[i] === '^') {
        const t = tex[i++];
        const v = group(depth + 1);
        if (t === '_') sub = v;
        else sup = v;
      }
      if (sub && sup) a = '<msubsup>' + a + sub + sup + '</msubsup>';
      else if (sub) a = '<msub>' + a + sub + '</msub>';
      else if (sup) a = '<msup>' + a + sup + '</msup>';
      s += a;
    }
    return s;
  }
  try {
    return '<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>' + sequence(null, 0) + '</mrow></math>';
  } catch {
    return '<code>' + escapeHTML(tex) + '</code>';
  }
}
