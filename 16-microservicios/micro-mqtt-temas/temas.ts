/**
 * Does an MQTT subscription pattern match a topic?
 * Levels are separated by '/'. '+' matches exactly one level; '#' (only as the last level) matches
 * any number of levels, including none ('sensores/#' matches 'sensores', 'sensores/sala' and 'sensores/sala/luz').
 * Any other level must be equal.
 */
export function coincide(patron: string, tema: string): boolean {
  // TODO: compare the levels of the pattern with the levels of the topic.
  return patron === tema;
}
