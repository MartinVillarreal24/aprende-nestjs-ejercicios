/**
 * Does a NATS subscription subject match a published subject?
 * Tokens are separated by '.'. '*' matches exactly one token; '>' (only as the last token) matches
 * one or more remaining tokens ('hora.>' matches 'hora.us' and 'hora.us.este', but not 'hora').
 * Any other token must be equal.
 */
export function coincide(suscripcion: string, subject: string): boolean {
  const patron = suscripcion.split('.');
  const tokens = subject.split('.');
  for (let i = 0; i < patron.length; i++) {
    if (patron[i] === '>') {
      return i === patron.length - 1 && tokens.length > i;
    }
    if (i >= tokens.length) {
      return false;
    }
    if (patron[i] !== '*' && patron[i] !== tokens[i]) {
      return false;
    }
  }
  return patron.length === tokens.length;
}
