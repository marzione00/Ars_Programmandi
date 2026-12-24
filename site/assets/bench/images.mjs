// The figures kept in the cells of a notebook.
import { it } from '../common/i18n.mjs';

export const MAX_NOTEBOOK_IMAGES = 6 * 1024 * 1024;
export const MAX_CELL_IMAGES = 12;
export const MAX_IMAGE = 1024 * 1024;
export function cleanImages(images) {
  if (images === undefined) return [];
  if (!Array.isArray(images) || images.length > MAX_CELL_IMAGES)
    throw Error(it`Massimo dodici figure per cella.`);
  return images.map(image => {
    if (
      typeof image !== 'string' ||
      image.length > MAX_IMAGE ||
      !/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(image)
    )
      throw Error(it`Figura notebook non valida o troppo grande.`);
    const header = atob(image.slice(22, 70));
    const dimension = offset => [0, 1, 2, 3].reduce((n, i) => n * 256 + header.charCodeAt(offset + i), 0);
    const width = dimension(16);
    const height = dimension(20);
    if (
      header.slice(12, 16) !== 'IHDR' ||
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width < 1 ||
      height < 1 ||
      width > 4096 ||
      height > 4096 ||
      width * height > 4000000
    )
      throw Error(it`Dimensioni figura notebook non valide.`);
    return image;
  });
}
