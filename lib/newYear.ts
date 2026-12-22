// Release-year rules for the glowing "NEW 2026" badges. Pure, so client components can import it.

/**
 * The release year of a 2026-or-later model or series status, else null: "NEW 2026", "2026 SS NEW", "Jan 2027".
 * A range ("2024-26 NEW") and a size added to an older series ("2026 SS Added") don't count as a new release.
 */
export function statusNewYear(status: string): number | null {
  if (/Added/i.test(status)) return null;
  const years = [...status.matchAll(/(?<![\d-])20(2[6-9]|3\d)(?![\d-])/g)].map((m) => Number(m[0]));
  return years.length ? Math.max(...years) : null;
}

/**
 * The release year of a 2026-or-later series, else null: the two-digit model year the name starts with
 * ("26 VANQUISH CE" → 2026), or a model status that names the year ("NEW 2027", "Jan 2027").
 */
export function newYearOf(name: string, statuses: string[]): number | null {
  const prefix = name.match(/^(2[6-9])\s/);
  const years = statuses.map(statusNewYear).filter((y): y is number => y != null);
  if (prefix) years.push(2000 + Number(prefix[1]));
  return years.length ? Math.max(...years) : null;
}
