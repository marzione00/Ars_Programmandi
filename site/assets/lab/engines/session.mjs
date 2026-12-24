// One execution seen from the page: it collects the output and, when the program waits for the keyboard,
// asks for a line and lets the program go on from there.
const MAX_KEPT = 1 << 21;

// ask() gives the line typed by the user, null for the end of the input, or undefined to stop.
export async function execute(engine, request, { output = () => {}, image, progress, ask } = {}) {
  let input = request.input ?? '';
  let closed = Boolean(request.closed);
  let tape;
  let build = request.build;
  let shown = '';
  for (;;) {
    let text = '';
    let printed = '';
    let errors = '';
    let matches = true;
    const result = await engine.run(
      { ...request, input, closed, tape, build },
      {
        image,
        progress,
        output(stream, part) {
          if (text.length < MAX_KEPT) {
            text += part;
            if (stream === 'err') errors += part;
            else printed += part;
          }
          // A program that runs again after an answer repeats what is already on the screen: only what
          // follows is shown. If it took another way, everything it writes from there is shown.
          const start = text.length - part.length;
          if (matches && start < shown.length) {
            const known = shown.slice(start, start + part.length);
            if (part.startsWith(known)) {
              if (part.length > known.length) output(stream, part.slice(known.length));
              return;
            }
            matches = false;
          }
          output(stream, part);
        },
      },
    );
    // output: everything, in the order in which it was written; printed and errors: the two streams apart.
    if (result.status !== 'input' || !ask) return { ...result, output: text, printed, errors };
    shown = text;
    const line = await ask();
    if (line === undefined) return { status: 'stopped', output: text };
    if (line === null) closed = true;
    else input += line + '\n';
    ({ tape, build } = result);
  }
}
