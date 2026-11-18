/** "First Last" from a hospital user record ('' when it has neither). */
export const fullNameOf = user =>
  user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '';

/** Up to two capital letters from a name: "Test 2019" -> "T2", "meera" -> "M". */
export const initialsOf = name =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');

/** "doctor" -> "Doctor" ('' when there is no role). */
export const roleLabel = role => {
  const text = String(role || '').trim();
  return text ? text[0].toUpperCase() + text.slice(1).toLowerCase() : '';
};

/** "1 top-up", "3 top-ups". */
export const countLabel = (count, one, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

/** First word of a name, for a short greeting: "Meera Nair" -> "Meera" (the whole text when it has no space). */
export const firstNameOf = name => String(name || '').trim().split(/\s+/)[0] || '';
