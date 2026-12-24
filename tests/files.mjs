// Where the files are: the published site in site/, everything else beside it.
import {existsSync,readFileSync} from 'node:fs';
export const ROOT=new URL('../',import.meta.url),SITE=new URL('site/',ROOT);
export const place=path=>new URL(path,existsSync(new URL(path,SITE))?SITE:ROOT),read=path=>readFileSync(place(path),'utf8');
