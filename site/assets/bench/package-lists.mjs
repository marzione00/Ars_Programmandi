// Lists of packages: profiles, catalogue, versions.
import { it } from '../common/i18n.mjs';
import { validPackage } from './checks.mjs';

export const PACKAGE_PROFILES = {
  Statistica: ['MASS', 'boot', 'car', 'lmtest', 'broom'],
  DataScience: ['ggplot2', 'dplyr', 'tidyr', 'readxl', 'writexl'],
  Geostatistica: ['gstat', 'sf', 'sp', 'terra'],
  MachineLearning: ['randomForest', 'rpart', 'e1071', 'caret'],
  Spaziale: ['sf', 'terra', 'stars', 'sp'],
};
export function catalogRows(a) {
  if (!Array.isArray(a) || a.length % 4 || a.length > 120000) throw Error(it`Catalogo non valido.`);
  const seen = new Set();
  const out = [];
  for (let i = 0; i < a.length; i += 4) {
    if (!validPackage(a[i]) || seen.has(a[i])) continue;
    seen.add(a[i]);
    out.push({
      name: a[i],
      version: String(a[i + 1] ?? '').slice(0, 100),
      deps: String(a[i + 2] ?? '').slice(0, 1000),
      imports: String(a[i + 3] ?? '').slice(0, 1000),
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
export function cleanVersions(rows) {
  return rows
    .filter(p => validPackage(p.name))
    .slice(0, 500)
    .map(p => ({
      name: p.name,
      version: String(p.version).slice(0, 100),
      state: p.state === 'caricato' ? 'caricato' : 'installato',
    }));
}
