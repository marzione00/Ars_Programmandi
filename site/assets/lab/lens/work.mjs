// How much work a program has done up to a step: how many times each line has run, and what kind of operations.
// Goes along the steps of an execution. add(work, n) counts the step n; the counts start again when the program
// goes back or when another program takes its place.
import { it } from '../../common/i18n.mjs';

class Work {
  constructor() {
    this.reset();
  }
  reset() {
    this.at = null;
    this.lines = new Map();
    this.kinds = new Map();
    this.calls = this.deepest = 0;
  }
  line(key) {
    this.lines.set(key, (this.lines.get(key) ?? 0) + 1);
  }
  kind(name, n = 1) {
    if (n) this.kinds.set(name, (this.kinds.get(name) ?? 0) + n);
  }
  // key: what identifies the execution; first and last: the steps that can be counted.
  until(key, first, last, add) {
    if (this.key !== key || this.at === null || last < this.at || first !== this.first) {
      this.reset();
      this.key = key;
      this.first = first;
      this.at = first;
    }
    for (; this.at < last;) add(this, ++this.at);
    return this;
  }
}

// The recording of a program in Python, C++, Java or R.
export class ProgramWork extends Work {
  read(recording, n) {
    return this.until(recording, recording.first, n, (work, k) => {
      const step = recording.step(k);
      const before = recording.state(k - 1);
      const after = recording.state(k);
      const statement = recording.statement(step.at);
      if (['riga', 'giro'].includes(step.event) && statement)
        work.line(statement.path + ':' + statement.line);
      if (
        step.event === 'entra' &&
        before.stack.some(({ kind }) => kind !== 'file' || before.stack.length === 1)
      )
        work.calls++;
      work.deepest = Math.max(
        work.deepest,
        after.stack.filter(({ kind }) => kind !== 'file').length + after.hidden,
      );
      // What the step reads: the names and the elements, not the results that it computes.
      for (const item of step.values)
        if (['Name', 'Subscript', 'Attribute', 'Deref', 'Member', 'DeclRefExpr'].includes(item.kind))
          work.kind('letture');
        else work.kind(item.kind === 'Call' ? 'chiamate' : 'calcoli');
      work.kind('letture', step.reads?.length ?? 0);
      if (step.sums) work.kind('calcoli', step.sums.length);
      const old = new Map(before.stack.map(frame => [frame.id, frame]));
      for (const frame of after.stack)
        for (const item of frame.vars) {
          const past = old.get(frame.id)?.vars.find(({ label }) => label === item.label);
          if ((past && past.text === item.text && past.ref === item.ref) || item.own || item.head) continue;
          if (!past && step.event === 'entra' && !item.at) continue;
          work.kind('scritture');
        }
      for (const [id, object] of after.heap) {
        const past = before.heap.get(id);
        if (!past) {
          work.kind('oggetti');
          continue;
        }
        if (past.items === object.items) continue;
        object.items.forEach((item, i) => {
          const was = past.items[i];
          if (was && was.text === item.text && was.ref === item.ref) return;
          work.kind('scritture');
        });
      }
    });
  }
}
// The simulator of the processor.
export class MachineWork extends Work {
  constructor(processor) {
    super();
    this.processor = processor;
  }
  read(machine) {
    const { families, calls, may } = this.processor.work;
    const { history, steps } = machine;
    const first = steps - history.length;
    return this.until(
      machine.program,
      this.key === machine.program && this.first <= first && this.at >= first && this.at <= steps
        ? this.first
        : first,
      steps,
      (work, k) => {
        const { instruction: i, next } = history[k - first - 1];
        work.line(':' + i.line);
        work.kind(families.find(([pattern]) => pattern.test(i.name))?.[1] ?? 'altro');
        if (calls.test(i.name)) work.calls++;
        if (may.test(i.name)) work.kind(next === i.next ? it`salti non avvenuti` : it`salti avvenuti`);
      },
    );
  }
}
