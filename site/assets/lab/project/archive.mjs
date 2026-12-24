// Opens a ZIP made by any program, for instance the folder of an exercise compressed on a computer. The
// archives of the R workbench follow the stricter format of assets/zip.mjs, which also writes the ZIP
// downloaded from here. Sizes, names and checksums are verified before the project is replaced.
import { it } from '../../common/i18n.mjs';
import { MAX_ENTRIES, MAX_FILE, MAX_PROJECT } from '../../common/limits.mjs';
import { checkedTree, validPath } from '../../common/paths.mjs';
import { crc32 } from '../../common/zip.mjs';

const JUNK = /(?:^|\/)(?:__MACOSX\/|\.git\/|\.DS_Store$|Thumbs\.db$|desktop\.ini$)/;
const damaged = () => Error(it`Il file non è un archivio ZIP leggibile.`);
function nameOf(bytes) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('latin1').decode(bytes);
  }
}
// The announced size is a limit: an archive that expands beyond it is refused before filling the memory.
async function inflate(bytes, size) {
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const out = new Uint8Array(size);
  let at = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (at + value.length > size) throw damaged();
      out.set(value, at);
      at += value.length;
    }
  } catch {
    reader.cancel().catch(() => {});
    throw damaged();
  }
  if (at !== size) throw damaged();
  return out;
}

export async function readArchive(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const u16 = at => view.getUint16(at, true);
  const u32 = at => view.getUint32(at, true);
  let end = bytes.length - 22;
  while (end >= 0 && end >= bytes.length - 65557 && u32(end) !== 0x06054b50) end--;
  if (end < 0 || u32(end) !== 0x06054b50) throw damaged();
  const count = u16(end + 10);
  const records = [];
  let at = u32(end + 16);
  let total = 0;
  if (count === 0xffff || at === 0xffffffff)
    throw Error(
      it`L’archivio è nel formato ZIP64, che il laboratorio non apre: contiene troppi file o è troppo grande.`,
    );
  if (count > MAX_ENTRIES * 4) throw Error(it`L’archivio contiene troppi file.`);
  for (let i = 0; i < count; i++) {
    if (at + 46 > end || u32(at) !== 0x02014b50) throw damaged();
    const [flags, method] = [u16(at + 8), u16(at + 10)];
    const [crc, packed, size] = [u32(at + 16), u32(at + 20), u32(at + 24)];
    const length = u16(at + 28);
    const local = u32(at + 42);
    const name = nameOf(bytes.subarray(at + 46, at + 46 + length))
      .replaceAll('\\', '/')
      .normalize('NFC');
    at += 46 + length + u16(at + 30) + u16(at + 32);
    if (name.endsWith('/') || JUNK.test(name)) continue;
    if (flags & 1) throw Error(it`L’archivio è protetto da una password.`);
    if (method !== 0 && method !== 8)
      throw Error(it`Il file ` + name.slice(0, 100) + it` usa una compressione che il laboratorio non apre.`);
    if (!validPath(name)) throw Error(it`L’archivio contiene un nome non ammesso: ` + name.slice(0, 100));
    if (size > MAX_FILE || (total += size) > MAX_PROJECT)
      throw Error(it`I file dell’archivio superano la dimensione massima di un progetto, 96 MiB.`);
    if (local + 30 > bytes.length || u32(local) !== 0x04034b50) throw damaged();
    const start = local + 30 + u16(local + 26) + u16(local + 28);
    if (start + packed > bytes.length || (method === 0 && packed !== size)) throw damaged();
    records.push({ name, method, crc, size, data: bytes.subarray(start, start + packed) });
  }
  if (!records.length) throw Error(it`L’archivio non contiene file.`);
  if (records.length > MAX_ENTRIES) throw Error(it`L’archivio contiene troppi file.`);
  // A compressed folder has one name in front of every file: it is not part of the project.
  const top = records[0].name.split('/')[0] + '/';
  if (
    !['lezioni/', 'esercizi/', 'esempi/'].includes(top) &&
    records.every(({ name }) => name.startsWith(top) && name.length > top.length)
  )
    for (const record of records) record.name = record.name.slice(top.length);
  checkedTree(records.map(({ name }) => name));
  const files = new Map();
  for (const { name, method, crc, size, data } of records) {
    const content = method === 8 ? await inflate(data, size) : data.slice();
    if (crc32(content) !== crc) throw damaged();
    files.set(name, content);
  }
  return files;
}
