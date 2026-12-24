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

/**
 * Who signed a case, as a name. The record keeps the login name (as the old panel did); it becomes
 * "Dr. First Last" when the hospital user list has that login.
 */
export const signerName = (value, users = []) => {
  const text = String(value || '').trim();
  const match = (users || []).find(
    u => u && String(u.userName || '').trim().toLowerCase() === text.toLowerCase(),
  );
  const full = text ? fullNameOf(match) : '';
  return full ? `Dr. ${full}` : text;
};

/**
 * The doctor of an appointment as a name. The old app stored the doctor's e-mail; that becomes the
 * hospital user's "First Last" when the user list has them (otherwise the text is shown as it is).
 */
export const doctorLabel = (value, users = []) => {
  const text = String(value || '').trim();
  if (!text.includes('@')) return text;
  const match = (users || []).find(
    u => u && String(u.email || '').trim().toLowerCase() === text.toLowerCase(),
  );
  return fullNameOf(match) || text;
};
