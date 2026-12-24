// Completion of the names while typing, and search in the scripts.
import { rQuote } from '../common/webr.mjs';

export function completionContext(code, position) {
  const before = code.slice(0, position);
  const prefix = before.match(/[A-Za-z0-9._]*$/)?.[0] ?? '';
  const column = before.match(/([A-Za-z.][A-Za-z0-9._]*)\$[A-Za-z0-9._]*$/);
  const namespace = before.match(/([A-Za-z][A-Za-z0-9.]*)::[A-Za-z0-9._]*$/);
  // Only uncomplicated calls are resolved; arbitrary R expressions are never evaluated.
  const call = before.match(
    /(?:^|[^A-Za-z0-9._:])((?:[A-Za-z][A-Za-z0-9.]*::)?[A-Za-z.][A-Za-z0-9._]*)\([^()]*$/,
  );
  return {
    prefix,
    start: position - prefix.length,
    kind: column ? 'column' : namespace ? 'namespace' : call ? 'argument' : 'word',
    target: column?.[1] ?? namespace?.[1] ?? call?.[1] ?? '',
  };
}
export function completionExpression(context) {
  const q = rQuote(context.target);
  if (context.kind === 'column')
    return `base::local({x<-base::get(${q},envir=.GlobalEnv,inherits=FALSE); base::as.character(base::names(x))})`;
  if (context.kind === 'namespace')
    return `base::local({if(!(${q} %in% base::loadedNamespaces())) character() else base::getNamespaceExports(${q})})`;
  if (context.kind === 'argument') {
    const parts = context.target.split('::');
    const fn =
      parts.length === 2
        ? `base::getExportedValue(${rQuote(parts[0])},${rQuote(parts[1])})`
        : `base::get(${q},envir=.GlobalEnv,mode='function')`;
    return `base::local({f<-${fn}; a<-base::names(base::formals(base::args(f))); base::paste0(a[a!='...'],' = ')})`;
  }
  return 'base::ls(envir=.GlobalEnv,all.names=FALSE)';
}
export function completionText(value, kind) {
  if (
    kind === 'column' &&
    (!/^(?:[A-Za-z]|\.(?!\d))[A-Za-z0-9._]*$/.test(value) ||
      /^(if|else|repeat|while|function|for|in|next|break|TRUE|FALSE|NULL|Inf|NaN|NA|NA_integer_|NA_real_|NA_complex_|NA_character_)$/.test(
        value,
      ))
  )
    return '`' + value.replaceAll('\\', '\\\\').replaceAll('`', '\\`') + '`';
  return value;
}
export function searchScripts(tabs, query, limit = 100) {
  if (!query.trim()) return [];
  const out = [];
  const q = query.toLocaleLowerCase();
  for (const tab of tabs) {
    const lines = tab.code.split('\n');
    let offset = 0;
    for (let i = 0; i < lines.length; i++) {
      const column = lines[i].toLocaleLowerCase().indexOf(q);
      if (column >= 0)
        out.push({
          name: tab.name,
          line: i + 1,
          start: offset + column,
          end: offset + column + query.length,
          text: lines[i].slice(0, 180),
        });
      if (out.length >= limit) return out;
      offset += lines[i].length + 1;
    }
  }
  return out;
}
export const COMPLETIONS = [
  'library',
  'install.packages',
  'mean',
  'median',
  'sd',
  'var',
  'summary',
  'head',
  'str',
  'data.frame',
  'read.csv',
  'read.csv2',
  'read.table',
  'write.csv',
  'saveRDS',
  'readRDS',
  'plot',
  'hist',
  'boxplot',
  'ggplot',
  'aes',
  'geom_point',
  'geom_smooth',
  'lm',
  'glm',
  'predict',
  'anova',
  't.test',
  'cor',
  'prcomp',
  'set.seed',
  'rnorm',
  'runif',
  'sample',
  'seq',
  'rep',
  'length',
  'nrow',
  'ncol',
  'names',
  'subset',
  'aggregate',
  'lapply',
  'sapply',
  'apply',
  'ifelse',
  'is.na',
  'na.omit',
  'sessionInfo',
  'print',
  'help',
  'source',
  'list.files',
  'getwd',
  'setwd',
  'dir.create',
  'pdf',
  'png',
  'svg',
  'dev.off',
];
