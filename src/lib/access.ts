// Regole di accesso condivise da server e pagine. Il server decide sempre, le pagine le usano solo per mostrare i pulsanti giusti.
interface AccessUser {
  purchases?: string[];
  subscriptionStatus?: string;
  subscriptionTier?: string;
}

export function hasActivePlan(user: AccessUser | null | undefined): boolean {
  return user?.subscriptionStatus === 'active' && ['base', 'pro', 'elite'].includes(user.subscriptionTier ?? '');
}

/** Ultimo giorno di accesso alla Room (AAAA-MM-GG), o null se non è attiva. */
export function roomAccessUntil(user: AccessUser | null | undefined): string | null {
  const today = new Date().toISOString().slice(0, 10);
  const last = (user?.purchases ?? [])
    .filter((p) => p.startsWith('room-'))
    .map((p) => p.split('@')[1] ?? '')
    .sort()
    .at(-1);
  return last && last >= today ? last : null;
}

export function hasProgramAccess(user: AccessUser | null | undefined, program: { id: number; price: number }): boolean {
  return (
    program.price === 0 ||
    !!user?.purchases?.includes(String(program.id)) ||
    hasActivePlan(user) ||
    !!roomAccessUntil(user)
  );
}
