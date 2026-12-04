/**
 * Does a NATS subscription subject match a published subject?
 * Tokens are separated by '.'. '*' matches exactly one token; '>' (only as the last token) matches
 * one or more remaining tokens ('hora.>' matches 'hora.us' and 'hora.us.este', but not 'hora').
 * Any other token must be equal.
 */
export function coincide(suscripcion: string, subject: string): boolean {
  // TODO: compare token by token.
  return suscripcion === subject;
}
