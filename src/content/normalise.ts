/** Case- and accent-insensitive form, with punctuation collapsed to spaces. */
export function normalise(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Same as normalise, with spaces removed, for duplicate and overlap checks. */
export function compact(value: string): string {
  return normalise(value).replace(/ /g, '');
}
