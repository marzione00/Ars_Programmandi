// Reads what observe.h writes about a running C++ program: functions in progress with their variables,
// memory asked with new, values that pass by. The result is in the form of trace/recording.mjs: a pointer
// becomes a reference to the variable, to the object or to the element that is at its address.
import { both, it } from '../../../common/i18n.mjs';

const NAMES = [
  [/std::__\w+::|std::(?=\w)/g, ''],
  [/basic_string<char(?:, char_traits<char>)?(?:, allocator<char>)?>/g, 'string'],
  [
    /, (?:allocator|less|hash|equal_to|default_delete|greater|char_traits)<(?:[^<>]|<(?:[^<>]|<[^<>]*>)*>)*>/g,
    '',
  ],
  [/, deque<(?:[^<>]|<[^<>]*>)*>/g, ''],
  [/^const /, ''],
  [/ \*/g, '*'],
];
export const typeName = text => NAMES.reduce((name, [pattern, by]) => name.replace(pattern, by), text);
const hex = address => '0x' + address.toString(16);
const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
const GLOBAL = 1000000000;
const typed = ({ y }) => (y ? { type: y } : {});

export class State {
  // statements, writes, enums: what observe.mjs knows about the program.
  constructor({ statements, writes, enums }) {
    Object.assign(this, { statements, writes, enums });
    this.ids = new Map();
    this.places = [];
    this.raw = new Set();
    this.known = new Set();
  }
  id(key) {
    let id = this.ids.get(key);
    if (!id) this.ids.set(key, (id = this.ids.size + 1));
    return id;
  }

  // The text of a value, on one line.
  brief(value, room = 30) {
    if (value.t !== undefined && value.e === undefined) return value.t;
    if (value.e !== undefined) {
      const type = typeName(value.e);
      const name = this.enums[type.replace(/^.*::/, '')]?.[value.t];
      return name ? `${type.replace(/^.*::/, '')}::${name}` : value.t;
    }
    if (value.s !== undefined && value.p === undefined)
      return JSON.stringify(value.s) + (value.n > 80 && value.k === undefined ? '…' : '');
    if (value.p !== undefined)
      return value.p === 0
        ? value.c
          ? both('vuoto', 'empty')
          : 'nullptr'
        : value.s !== undefined
          ? JSON.stringify(cut(value.s, 40))
          : value.c
            ? typeName(value.c).replace(/<.*/, '')
            : hex(value.p);
    if (value.o !== undefined)
      return typeName(value.o)
        .replace(/^\(lambda at .*\)$/, 'lambda')
        .replace(/^.*\(lambda at .*$/, 'lambda');
    const parts = value.i
      ? value.i.map(([key, , item]) => (key ? this.brief(key, 12) + ': ' : '') + this.brief(item, 14))
      : value.f.map(([, , , item]) => this.brief(item, 14));
    const shown = [];
    let used = 2;
    for (const part of parts) {
      if (used + part.length > room - 3 && shown.length) break;
      shown.push(part);
      used += part.length + 2;
    }
    return (
      '{' +
      shown.join(', ') +
      (shown.length < (value.n ?? parts.length) ? (shown.length ? ', …' : '…') : '') +
      '}'
    );
  }

  // One state. raw: JSON of observe.h. last: the statement whose step ends here.
  read(raw, last) {
    const { calls, depth, globals, heap } = raw;
    const stack = [];
    const objects = new Map();
    this.places = [];
    this.links = [];
    const frames = [
      ...(globals.length ? [[GLOBAL, it`variabili globali`, -1, globals]] : []),
      ...[...calls].reverse(),
    ];
    // Memory asked with new first: what it contains is not described again by the pointers.
    const seen = new Set();
    for (const [address, size, value] of heap) {
      if (seen.has(address)) continue;
      seen.add(address);
      this.object('h' + address, address, size, value, it`nello heap`, objects);
    }
    this.initial(frames, last);
    for (const [id, title, , names] of frames) {
      const vars = [];
      for (const [name, address, size, alias, value] of names)
        this.variable(id, name, address, size, Boolean(alias), value, vars, objects);
      stack.push({ id, name: title, kind: id === GLOBAL ? 'file' : 'funzione', vars });
    }
    for (const { row, address, wide, self } of this.links) {
      let target = this.find(address, wide);
      // An object that is being built, or destroyed, before it has a name or after it has lost it.
      if (!target && self?.f?.length)
        target = {
          ref: this.object('s' + address, address, wide, self, it`in costruzione`, objects),
          more: {},
        };
      if (!target) continue;
      if (target.ref) row[2] = target.ref;
      row[3] = { ...row[3], ...target.more };
    }
    return { stack, hidden: Math.max(0, depth - calls.length), heap: [...objects.values()] };
  }
  // Variables declared without a value: what they contain is there by chance until something writes in them.
  initial(frames, last) {
    const statement = this.statements[last];
    const written = this.writes[last] ?? [];
    const now = new Set();
    for (const [id, , , names] of frames) {
      for (const [name] of names) {
        const key = id + ':' + name;
        now.add(key);
        if (!this.known.has(key)) {
          if (statement?.[5] === 'Decl' && (statement[6][1] ?? '').split(',').includes(name))
            this.raw.add(key);
        } else if (written.includes(name)) {
          this.raw.delete(key);
        }
      }
    }
    this.known = now;
    for (const key of this.raw) if (!now.has(key)) this.raw.delete(key);
  }
  // A row for each variable; an object that stays inside its variable has a row for each field.
  variable(frame, label, address, size, alias, value, rows, objects) {
    const raw = this.raw.has(frame + ':' + label);
    const more = { at: address };
    const target = { more: { to: [frame, label] } };
    if (alias) {
      const row = [label, this.brief(value), 0, { ...more, ...typed(value), alias: true }];
      rows.push(row);
      this.links.push({ row, address });
      return;
    }
    if (size) this.places.push([address, address + size, target]);
    if (value.i) {
      const id = this.object(
        frame + ':' + label,
        address,
        size,
        value,
        value.k === 'array' ? it`nello stack` : '',
        objects,
        raw,
      );
      target.more = { ...target.more, holds: id };
      rows.push([label, raw ? '?' : this.brief(value), id, { ...more, own: true }]);
      return;
    }
    if (value.f && size) {
      rows.push([label, typeName(value.c), 0, { ...more, head: true }]);
      for (const [name, at, wide, item] of value.f)
        this.variable(frame, `${label}.${name}`, at, at ? wide : 0, false, item, rows, objects);
      return;
    }
    const row = [label, raw ? '?' : this.brief(value), 0, { ...more, ...typed(value) }];
    rows.push(row);
    if (value.p) this.links.push({ row, address: value.p, wide: value.z, self: value.self });
  }
  // Something with parts, drawn on its own: a container, an array, a block of memory asked with new.
  object(key, address, size, value, where, objects, raw = false) {
    const id = this.id(key);
    const items = [];
    const object = { id, where, size: value.n ?? 1, items };
    objects.set(id, object);
    const whole = { ref: id, more: {} };
    if (size) this.places.push([address, address + size, whole]);
    const add = (label, at, item, i, wide = 0) => {
      const row = [label, raw ? '?' : this.brief(item, 24), 0, { ...(at ? { at } : {}), ...typed(item) }];
      items.push(row);
      if (at) this.places.push([at, at + (wide || value.z || 1), { ref: id, more: { part: i } }]);
      if (item.i) {
        row[2] = this.object(`${key}/${label || i}`, 0, 0, item, '', objects);
        row[3] = { ...row[3], own: true };
      } else if (item.p) {
        this.links.push({ row, address: item.p, wide: item.z });
      }
    };
    if (value.i) {
      object.form = value.k === 'array' ? 'sequenza' : value.k;
      object.title =
        typeName(value.c) + (value.k === 'array' && where === it`nello heap` ? `[${value.n}]` : '');
      if (value.room > value.n) object.where = it`posto per ${value.room}`;
      value.i.forEach(([label, at, item], i) =>
        add(label ? this.brief(label, 24) : value.k === 'insieme' ? '' : String(i), at, item, i),
      );
    } else if (value.f) {
      object.form = 'campi';
      object.title = typeName(value.c);
      value.f.forEach(([label, at, wide, item], i) => add(label, at, item, i, wide));
      object.size = items.length;
    } else {
      object.form = 'sequenza';
      object.title = value.e ? typeName(value.e) : where === it`nello heap` ? this.titleOf(value) : '';
      add('', address, value, 0);
    }
    return id;
  }
  titleOf(value) {
    return value.s !== undefined
      ? 'string'
      : value.p !== undefined
        ? both('puntatore', 'pointer')
        : /^'/.test(value.t)
          ? 'char'
          : /^(?:true|false)$/.test(value.t)
            ? 'bool'
            : /[.e]/.test(value.t)
              ? 'double'
              : 'int';
  }
  // What is at an address: the smallest place that contains it and that is not smaller than what is wanted, so
  // that a pointer to an object is not taken for one to its first field.
  find(address, wide = 0) {
    let best = null;
    let size = Infinity;
    for (const [from, to, target] of this.places)
      if (address >= from && address < to && to - from < size && to - from >= (wide || 0)) {
        best = target;
        size = to - from;
      }
    return best;
  }
  // A value that passes by: its text, and the object it refers to.
  value(raw) {
    return [this.brief(raw, 40), ...(raw.p ? this.refer(raw.p, raw.z) : raw.y ? [0, typed(raw)] : [0])];
  }
  refer(address, wide = 0) {
    const found = this.find(address, wide);
    if (!found) return [0];
    const { holds, ...more } = found.more;
    return [found.ref ?? holds ?? 0, more];
  }
}
