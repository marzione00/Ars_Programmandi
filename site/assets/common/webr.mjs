// What the bench and the laboratory of R need to know to talk with webR.

export const ROOT = '/lab-r';
export const VERSION = '0.6.0';
export const BASE = new URL('../../vendor/webr/', import.meta.url).href;
// R refuses the characters that change the direction of the text in a string, unless they are written as escapes.
export function rQuote(s) {
  return (
    '"' +
    String(s)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t')
      .replace(
        /[\x00-\x08\x0b\x0c\x0e-\x1f\u202a-\u202e\u2066-\u2069]/g,
        c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'),
      ) +
    '"'
  );
}
// Name of the package an R error reports as not installed, if it is a valid package name.
export function missingPackage(message) {
  const m =
    /(?:there is no package called|non c'è alcun pacchetto chiamato) [‘'"]([A-Za-z][A-Za-z0-9.]{0,99})[’'"]/.exec(
      String(message),
    );
  return m ? m[1] : '';
}
// A site the user may authorise for R: an origin written in full, over HTTPS. Plain HTTP counts only
// while the laboratory itself is served that way, during development. assets/common/r-worker.js applies the
// same rule to what it reports and to what it accepts.
export function siteOrigin(value, insecure = false) {
  if (typeof value !== 'string' || value.length > 300) return '';
  try {
    const target = new URL(value);
    return target.origin === value &&
      (target.protocol === 'https:' || (insecure && target.protocol === 'http:'))
      ? value
      : '';
  } catch {
    return '';
  }
}
