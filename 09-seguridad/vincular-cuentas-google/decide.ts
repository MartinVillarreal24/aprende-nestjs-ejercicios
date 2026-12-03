export interface GoogleProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
}

export type Decision =
  | { action: 'sign-in'; userId: string }
  | { action: 'create' }
  | { action: 'link-required' }
  | { action: 'unverified' };

// identities: "google:<sub>" -> user id. emails: the emails that already have an account.
export function decide(
  profile: GoogleProfile,
  identities: Map<string, string>,
  emails: Set<string>,
): Decision {
  // TODO, in this order:
  // 1. the Google account is already linked (look it up by `sub`, never by email): sign in.
  // 2. Google did not verify the email: 'unverified'.
  // 3. the email already has an account: 'link-required' (never merge accounts silently).
  // 4. otherwise it is a new person: 'create'.
  return { action: 'create' };
}
