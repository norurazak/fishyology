/**
 * The ten player pictures: 1 to 5 are men, 6 to 10 are women. They are drawn by
 * scripts/rank-patches/avatars.js.
 *
 * A profile stores the web address in `id`, which used to be the picture itself. Those ten
 * addresses are the only ones the database accepts (profiles_avatar_ok in
 * supabase/anti-cheat.sql), so they are kept as names and never loaded.
 */
const option = (n: number) => ({
  id: `https://api.dicebear.com/7.x/bottts/svg?seed=Angler${n}&backgroundColor=0D141B`,
  src: `/game/avatars/${n}.webp`,
});
const range = (from: number) => Array.from({ length: 5 }, (_, i) => option(from + i));

export const AVATARS = { male: range(1), female: range(6) };

const SRC = new Map([...AVATARS.male, ...AVATARS.female].map((a) => [a.id, a.src]));

/** The picture for a profile's stored avatar. Undefined if there is none, or it isn't one of the ten. */
export const avatarSrc = (stored?: string | null) => (stored ? SRC.get(stored) : undefined);
