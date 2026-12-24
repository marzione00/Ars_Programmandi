// Small pieces that more than one view uses.
import { el } from '../../../common/dom.mjs';
import { LOCALE } from '../../../common/i18n.mjs';

export const count = (n, one, many) => (n === 1 ? one : `${n.toLocaleString(LOCALE)} ${many}`);
export const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
/** A list of names with their values. */
export function facts(rows) {
  return el(
    'dl',
    { class: 'bit-facts' },
    ...rows.flatMap(([name, value]) => [el('dt', {}, name), el('dd', {}, value)]),
  );
}
