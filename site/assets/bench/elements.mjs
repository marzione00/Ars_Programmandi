// Small pieces of page: buttons, rows, downloads, sizes.
import { boundedText } from '../common/text.mjs';
import { $, bench } from './state.mjs';

let downloadUrl = null;
export function button(label, fn, requiresR = true) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  if (requiresR) {
    b.dataset.ready = '';
    b.disabled = !bench.ready || bench.busy;
  }
  b.addEventListener('click', fn);
  return b;
}
export function empty(parent, message) {
  const p = document.createElement('p');
  p.className = 'empty';
  p.textContent = message;
  parent.replaceChildren(p);
}
export function resource(parent, title, detail, actions = []) {
  if (bench.purging) return;
  const row = document.createElement('div');
  const text = document.createElement('div');
  const strong = document.createElement('strong');
  const small = document.createElement('small');
  const tools = document.createElement('div');
  row.className = 'resource-item';
  text.className = 'resource-text';
  tools.className = 'resource-actions';
  strong.textContent = boundedText(title, 1000);
  small.textContent = boundedText(detail, 2000);
  text.append(strong, small);
  tools.append(...actions);
  row.append(text, tools);
  parent.append(row);
}
export function dismissDownload() {
  if (downloadUrl) {
    URL.revokeObjectURL(downloadUrl);
    downloadUrl = null;
  }
  $('download-tray').hidden = true;
  $('download-link').removeAttribute('href');
}
export function download(data, filename, type = 'application/octet-stream') {
  if (bench.purging) return;
  dismissDownload();
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  downloadUrl = URL.createObjectURL(blob);
  const a = $('download-link');
  a.href = downloadUrl;
  a.download = filename;
  $('download-name').textContent = filename;
  $('download-tray').hidden = false;
  a.click();
}
// Names of files chosen on the device, in composed form (NFC): macOS can give accented letters as a
// letter followed by a combining mark, which the laboratory would refuse as a different name.
export const deviceName = file => String(file.name).normalize('NFC');
export function formatSize(bytes) {
  return bytes < 1024
    ? `${bytes} B`
    : bytes < 1048576
      ? `${(bytes / 1024).toFixed(1)} KiB`
      : `${(bytes / 1048576).toFixed(1)} MiB`;
}

export function connect() {
  $('dismiss-download').onclick = dismissDownload;
}
