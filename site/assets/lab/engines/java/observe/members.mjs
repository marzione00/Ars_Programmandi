// Classes and methods of a Java program to be followed: their names, their parameters, their bodies.
import { it } from '../../../../common/i18n.mjs';
import { run } from './statements.mjs';
import {
  LITERAL,
  T,
  at,
  bodyOf,
  children,
  closes,
  context,
  declare,
  opens,
  said,
  statement,
  statementsOf,
} from './text.mjs';

// Values that would say nothing in the drawing, and that no line of the program changes.
const TOOLS = /^(?:java\.util\.)?(?:Scanner|Random|Logger|BufferedReader|DecimalFormat|DateTimeFormatter)$/;
// ---- Classes and methods
export function members(writer, holder, owner) {
  for (const item of children(holder)) {
    if (/^(?:Class|Record|Enum|Interface)Declaration$/.test(item.name)) type(writer, item, owner);
    else if (item.name === 'MethodDeclaration' && owner) method(writer, item, owner);
    else if (item.name === 'ConstructorDeclaration' && owner)
      body(writer, item.getChild('ConstructorBody'), owner, {
        name: `new ${owner.name}()`,
        header: item,
        own: true,
      });
    else if (item.name === 'CompactConstructorDeclaration' && owner)
      body(writer, item.getChild('Block'), owner, {
        name: `new ${owner.name}()`,
        header: item,
        parameters: owner.components,
      });
    else if (item.name === 'StaticInitializer' && owner)
      body(writer, item.getChild('Block'), owner, { name: it`inizio di ${owner.name}`, header: item });
    else if (item.name === 'FieldDeclaration' && owner)
      for (const one of item.getChildren('VariableDeclarator'))
        for (const value of children(one)) inside(writer, value, owner);
    else if (/^(?:EnumBodyDeclarations|EnumConstant)$/.test(item.name)) members(writer, item, owner);
    else if (/Body$/.test(item.name)) members(writer, item, owner);
  }
}
// Classes and functions written inside the value of a field.
function inside(writer, value, owner) {
  if (value.name === 'ObjectCreationExpression' && value.getChild('ClassBody'))
    members(writer, value.getChild('ClassBody'), { name: '', outer: owner });
  else for (const child of children(value)) inside(writer, child, owner);
}
export function type(writer, item, outer) {
  const name = said(writer, item.getChild('Definition'));
  const made = bodyOf(item);
  const components = (item.getChild('RecordHeader')?.getChildren('RecordComponent') ?? []).map(part =>
    said(writer, part.getChild('Definition')),
  );
  const owner = { name, outer, components };
  if (!made) return;
  members(writer, made, owner);
  const { parent, shown } = writer.program.classes.get(name) ?? {};
  const fields = made.getChildren('FieldDeclaration').flatMap(part => {
    const words = part.getChild('Modifiers') ? said(writer, part.getChild('Modifiers')) : '';
    const kind = said(
      writer,
      children(part).find(({ name }) => name !== 'Modifiers'),
    );
    return part.getChildren('VariableDeclarator').map(one => {
      const value = children(one).at(-1);
      return {
        label: said(writer, one.getChild('Definition')),
        fixed: /\bstatic\b/.test(words),
        constant: /\bfinal\b/.test(words) && (LITERAL.test(value.name) || TOOLS.test(kind)),
      };
    });
  });
  if (!shown) return;
  // The object lists its fields; the class, once it is ready, its variables.
  const clause = item.getChild('SuperInterfaces');
  if (clause) opens(writer, children(clause)[0].to, ' labtrace.LabShown,');
  else opens(writer, item.getChild('Permits')?.from ?? made.from, ' implements labtrace.LabShown ');
  opens(
    writer,
    made.from + 1,
    `public void lab$show(){${writer.program.classes.get(parent)?.shown ? 'super.lab$show();' : ''}${[...components, ...fields.filter(({ fixed }) => !fixed).map(({ label }) => label)].map(label => `${T}f("${label}",this.${label});`).join('')}}`,
  );
  const common = fields.filter(({ fixed, constant }) => fixed && !constant);
  if (common.length)
    closes(
      writer,
      made.to - 1,
      `static{${T}known(()->{${common.map(({ label }) => `${T}f("${name === writer.program.main ? '' : name + '.'}${label}",${label});`).join('')}});}`,
    );
}
function method(writer, item, owner) {
  const block = item.getChild('Block');
  if (!block) return;
  const words = item.getChild('Modifiers') ? said(writer, item.getChild('Modifiers')) : '';
  const name = said(writer, item.getChild('Definition'));
  const fixed = /\bstatic\b/.test(words);
  const result = item.getChild('PrimitiveType');
  body(writer, block, owner, {
    name:
      ((fixed && owner.name === writer.program.main) || !owner.name || name === 'main'
        ? ''
        : owner.name + '.') +
      name +
      '()',
    header: item,
    own: !fixed,
    result: result ? said(writer, result) : '',
    apart: leavesResources(block) ? { fixed, item } : null,
  });
}
function parametersOf(writer, item) {
  return (item?.getChild('FormalParameters') ? children(item.getChild('FormalParameters')) : [])
    .filter(({ name }) => /Parameter$|^Definition$|^Identifier$/.test(name))
    .map(part =>
      said(
        writer,
        part.name === 'SpreadParameter'
          ? part.getChild('VariableDeclarator').getChild('Definition')
          : (part.getChild('Definition') ?? part),
      ),
    );
}
// Whether a return is inside a try that closes something by itself: the compiler cannot put another try
// around it.
function leavesResources(item, within = false) {
  if (within && item.name === 'ReturnStatement') return true;
  if (/^(?:LambdaExpression|ClassBody)$/.test(item.name)) return false;
  return children(item).some(child =>
    leavesResources(child, within || item.name === 'TryWithResourcesStatement'),
  );
}
// The code of a method, between its arrival and its end, however it ends. apart: the code goes in a method of
// its own, called from there.
export function body(writer, block, owner, about) {
  const key = writer.path + ':' + block.from;
  const lists = [
    writer.program.statements,
    writer.program.nodes,
    writer.program.changes,
    writer.program.scopes,
    writer.program.inner,
    writer.program.tests,
    writer.program.methods,
    writer.program.bodies,
    writer.edits,
  ];
  const sizes = lists.map(list => list.length);
  for (let level = writer.program.whole.get(key) ?? 0; level < 2; level++) {
    try {
      writer.program.bodies.push({
        key,
        path: writer.path,
        from: at(writer, about.header.from)[0],
        to: at(writer, block.to)[0],
        size: block.to - about.header.from,
        name: about.name,
        level,
      });
      follow(writer, block, owner, about, level);
      return;
    } catch (error) {
      // What the small parser has read badly is left as it is.
      if (error instanceof RangeError) throw error;
      lists.forEach((list, i) => {
        list.length = sizes[i];
      });
    }
  }
  writer.program.left.set(key, about.name);
}
function follow(
  writer,
  block,
  owner,
  { name, header, own = false, result = '', parameters = null, outer = null, apart = null },
  level,
) {
  const declared = statement(writer, header.from, block.from, 'FunctionDecl', [name]);
  const index =
    writer.program.methods.push({ name, owner: owner.name, statement: declared, names: [], first: 0 }) - 1;
  const ctx = context(writer, index, owner, outer?.scope.map(([label]) => [label, -1]) ?? []);
  ctx.result = result;
  if (level) ctx.expressions = false;
  const given = [...(own && owner.name ? ['this'] : []), ...(parameters ?? parametersOf(writer, header))]
    .map(label => `${T}l(${declare(writer, ctx, label)},${label});`)
    .join('');
  writer.program.methods[index].first = writer.program.methods[index].names.length;
  const list = statementsOf(block);
  const skip = list[0]?.name === 'ExplicitConstructorInvocation' ? list.shift() : null;
  const begin = `${T}enter(${index});try{${given}`;
  const end = `}catch(Throwable lab$t){${T}fail(lab$t);throw lab$t;}finally{${T}leave();}`;
  if (apart) {
    const { item, fixed } = apart;
    const word = item.getChild('Definition');
    const kind = writer.text.slice(item.getChild('Modifiers')?.to ?? item.from, word.from);
    opens(
      writer,
      block.from + 1,
      `${begin}${/\bvoid\s*$/.test(kind) ? '' : 'return '}lab$${index}(${parametersOf(writer, item).join(',')});${end}}private ${fixed ? 'static ' : ''}${kind}lab$${index}${writer.text.slice(word.to, block.from)}{`,
    );
  } else {
    opens(writer, skip ? skip.to : block.from + 1, list.length ? begin : begin + end);
  }
  for (const item of list) run(writer, item, ctx);
  // After what its statements add, which can end at the same point: }}.
  if (!apart && list.length) closes(writer, block.to - 1, end);
}
