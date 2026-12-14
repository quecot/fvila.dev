import { readFile } from 'node:fs/promises';
import { imageMetadata } from 'astro/assets/utils';

// Posters are exported at the same aspect ratio as their clips. Read them at
// build time so the first layout doesn't depend on loading any media.
const sizes = new Map<string, Promise<{ width: number; height: number }>>();
export function mediaSize(src: string) {
  let size = sizes.get(src);
  if (!size) {
    const path = 'public/work/' + src + '.webp';
    size = readFile(path)
      .then((bytes) => imageMetadata(bytes, path))
      .then(({ width, height }) => ({ width, height }));
    sizes.set(src, size);
  }
  return size;
}
