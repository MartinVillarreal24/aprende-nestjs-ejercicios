/**
 * Does an MQTT subscription pattern match a topic?
 * Levels are separated by '/'. '+' matches exactly one level; '#' (only as the last level) matches
 * any number of levels, including none ('sensores/#' matches 'sensores', 'sensores/sala' and 'sensores/sala/luz').
 * Any other level must be equal.
 */
export function coincide(patron: string, tema: string): boolean {
  const niveles = patron.split('/');
  const tramos = tema.split('/');
  for (let i = 0; i < niveles.length; i++) {
    if (niveles[i] === '#') {
      return i === niveles.length - 1;
    }
    if (i >= tramos.length) {
      return false;
    }
    if (niveles[i] !== '+' && niveles[i] !== tramos[i]) {
      return false;
    }
  }
  return niveles.length === tramos.length;
}
