// A valid 2x2 PNG (68 bytes), then padding after the IEND chunk to reach any size.
export const PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAC0lEQVR4nGNgQAYAAA4AAamRc7EAAAAASUVORK5CYII=';

export function crearPng(tamano = 68): Buffer {
  const base = Buffer.from(PNG_BASE64, 'base64');
  return tamano <= base.length ? base : Buffer.concat([base, Buffer.alloc(tamano - base.length)]);
}
