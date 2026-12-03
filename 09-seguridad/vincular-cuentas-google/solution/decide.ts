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
  const userId = identities.get(`google:${profile.sub}`);
  if (userId) return { action: 'sign-in', userId };
  if (!profile.emailVerified) return { action: 'unverified' };
  if (emails.has(profile.email)) return { action: 'link-required' };
  return { action: 'create' };
}
