/** Why the app signed the doctor out; the Login screen shows the matching message. */
export const SESSION_MESSAGES = {
  expired: 'Your session has expired. Please sign in again.',
  password_changed: 'Your password was changed. Please log in again with your new password.',
  inactive: 'Your account has been deactivated. Please contact the administrator.',
  not_doctor: 'Only doctor accounts can use this app.',
};

// Same rules as the web app: an account is off when the user or the hospital is marked off.
const isInactiveValue = value => {
  if (value === undefined || value === null) return false;
  if (value === 0 || value === '0' || value === false || value === 'false') return true;
  return ['inactive', 'deactivated', 'suspended'].includes(String(value).toLowerCase());
};

const isSwitchedOff = record =>
  record.isActive === false || record.active === false || record.is_active === false;

export const isDoctor = user => String((user && user.role) || '').trim().toLowerCase() === 'doctor';

// A signed-in record that names another role. One with no role at all is left alone.
export const hasOtherRole = user => Boolean(user && user.role) && !isDoctor(user);

export function isAccountInactive(user) {
  if (!user || typeof user !== 'object') return false;
  if (isInactiveValue(user.status !== undefined ? user.status : user.userStatus)) return true;
  if (isSwitchedOff(user)) return true;
  const { hospital } = user;
  if (hospital && typeof hospital === 'object') {
    return isInactiveValue(hospital.status) || isSwitchedOff(hospital);
  }
  return false;
}
