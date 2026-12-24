// Tables: R filters and orders them and sends one page at a time; import and export as CSV.
import { both, it } from '../common/i18n.mjs';
import { userPath } from '../common/paths.mjs';
import { ROOT, rQuote } from '../common/webr.mjs';

const PAGE_ROWS = 100;
const PAGE_COLUMNS = 30;
function viewerOptions(options = {}) {
  const integer = (value, fallback, max) =>
    Number.isInteger(value) && value >= 0 && value <= max ? value : fallback;
  return {
    page: integer(options.page, 0, 10000000),
    columnPage: integer(options.columnPage, 0, 100000),
    sort: integer(options.sort, 0, 1000000),
    ascending: options.ascending !== false,
    query: String(options.query ?? '').slice(0, 200),
  };
}
function dataSelection(name, options = {}) {
  const o = viewerOptions(options);
  return `x <- base::get(${rQuote(name)},envir=.GlobalEnv,inherits=FALSE)
    if(inherits(x,'table')) x<-as.data.frame(x,responseName='Freq',stringsAsFactors=FALSE)
    if (is.null(dim(x))) { if(!is.atomic(x)) stop('${it`Oggetto non tabellare`}'); x<-data.frame(${both('valore', 'value')}=x) }
    if(length(dim(x))!=2L) stop('${it`Sono supportati vettori, matrici e data.frame`}')
    x<-as.data.frame(x); total<-nrow(x)
    names<-attr(x,'row.names'); if(is.character(names)) x<-structure(c(list(\`${both('(riga)', '(row)')}\`=names),unclass(x)),row.names=.set_row_names(total),class='data.frame')
    columns<-ncol(x); ids<-seq_len(total)
    query<-${rQuote(o.query)}
    if(nzchar(query) && columns>0L) {
      keep<-rep(FALSE,total)
      for(j in seq_len(columns)) {
        z<-x[[j]]
        z<-if(is.atomic(z)&&is.null(dim(z))) as.character(z) else vapply(seq_len(total),function(i) paste(as.character(if(is.matrix(z)) z[i,,drop=TRUE] else z[[i]]),collapse=', '),character(1))
        keep<-keep | (!is.na(z) & grepl(tolower(query),tolower(z),fixed=TRUE))
      }
      ids<-ids[keep]
    }
    sortColumn<-${o.sort}L
    if(sortColumn>0L && sortColumn<=columns) {
      z<-x[[sortColumn]]
      if(!is.atomic(z)||!is.null(dim(z))) stop('${it`Questa colonna non supporta l’ordinamento`}')
      ids<-ids[order(z[ids],decreasing=${o.ascending ? 'FALSE' : 'TRUE'},na.last=TRUE)]
    }`;
}
export function dataPageExpression(name, options = {}) {
  const o = viewerOptions(options);
  return `base::local({${dataSelection(name, o)}
    page<-min(${o.page},max(0,ceiling(length(ids)/${PAGE_ROWS})-1))
    cp<-min(${o.columnPage},max(0,ceiling(columns/${PAGE_COLUMNS})-1))
    rr<-utils::head(ids[seq_along(ids)>page*${PAGE_ROWS}],${PAGE_ROWS})
    cc<-utils::head(seq_len(columns)[seq_len(columns)>cp*${PAGE_COLUMNS}],${PAGE_COLUMNS})
    types<-vapply(x[cc],function(z) paste(class(z),collapse='/'),character(1))
    missing<-vapply(x[cc],function(z) as.character(sum(is.na(z))),character(1))
    values<-lapply(x[rr,cc,drop=FALSE],function(z) vapply(seq_along(rr),function(i) {
      value<-if(is.matrix(z)) z[i,,drop=TRUE] else z[[i]]
      substr(paste(as.character(value),collapse=', '),1,500)
    },character(1)))
    c(as.character(c(length(rr),length(cc),total,columns,length(ids),page,cp)),names(x)[cc],types,missing,unlist(values,use.names=FALSE))
  })`;
}
export function parseDataPage(data) {
  if (!Array.isArray(data) || data.length < 7) throw Error(it`Risposta tabellare non valida.`);
  const [nr, nc, total, columns, filtered, page, columnPage] = data.slice(0, 7).map(Number);
  if (
    ![nr, nc, total, columns, filtered, page, columnPage].every(x => Number.isSafeInteger(x) && x >= 0) ||
    nr > PAGE_ROWS ||
    nc > PAGE_COLUMNS ||
    nr > filtered ||
    filtered > total ||
    nc > columns ||
    data.length !== 7 + 3 * nc + nr * nc
  )
    throw Error(it`Dimensioni tabellari non valide.`);
  const text = x => String(x ?? '').slice(0, 500);
  return {
    total,
    columns,
    filtered,
    page,
    columnPage,
    head: data.slice(7, 7 + nc).map(text),
    types: data.slice(7 + nc, 7 + 2 * nc).map(text),
    missing: data.slice(7 + 2 * nc, 7 + 3 * nc).map(text),
    rows: Array.from({ length: nr }, (_, i) =>
      Array.from({ length: nc }, (_, j) => text(data[7 + 3 * nc + j * nr + i])),
    ),
  };
}
export function dataExportExpression(name, options, path) {
  return `base::local({${dataSelection(name, options)}
    x<-x[ids,,drop=FALSE]
    safe<-function(z) {hit<-!is.na(z)&grepl('^[=+@\\t\\r-]',z)&!grepl('^[-+]?[0-9]+([.][0-9]+)?([eE][+-]?[0-9]+)?$',z)&!grepl('^[-+ ]*$',z);z[hit]<-paste0("'",z[hit]);z}
    for(j in seq_len(ncol(x))) if(is.character(x[[j]])||is.factor(x[[j]])) x[[j]]<-safe(as.character(x[[j]]))
    names(x)<-safe(names(x))
    utils::write.csv(x,file=${rQuote(path)},row.names=FALSE,na='',fileEncoding='UTF-8')
  })`;
}
function csvCell(s) {
  s = String(s ?? '');
  if (/^[=+@\-\t\r]/.test(s) && !/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
export function csvExport(rows) {
  return rows.map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
export function importExpression(path, sep, decimal, header, encoding, na) {
  if (
    !userPath(path) ||
    ![',', ';', '\t', ' '].includes(sep) ||
    !['.', ','].includes(decimal) ||
    !['UTF-8', 'latin1', ''].includes(encoding)
  )
    throw Error(it`Parametri di importazione non validi.`);
  return it`dati <- utils::read.table(${rQuote(ROOT + '/' + path)}, header=${header ? 'TRUE' : 'FALSE'}, sep=${rQuote(sep)}, dec=${rQuote(decimal)}, fileEncoding=${rQuote(encoding)}, na.strings=c("NA", "", ${rQuote(String(na).slice(0, 100))}), quote="\\\"", comment.char="", check.names=TRUE)\nutils::head(dati)\n`;
}
