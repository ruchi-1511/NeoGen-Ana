import { post, get, getSession } from './client';

// Some lists come back as a flat array, some keyed by group. Flatten both.
export function flattenList(data, key) {
  if (Array.isArray(data)) {
    return data;
  }
  if (data && Array.isArray(data[key])) {
    return data[key];
  }
  if (data && typeof data === 'object') {
    return Object.values(data).flatMap(v => (Array.isArray(v) ? v : []));
  }
  return [];
}

const hospitalEmail = () => {
  const s = getSession();
  return (s && s.hospital && s.hospital.email) || (s && s.email) || '';
};

// --- Auth (public) ---
export const login = ({ email, userName, password }) =>
  post('/auth/login', { email, userName, password }, { auth: false });

// `userName` (optional) picks one user when several share the hospital account e-mail.
export const forgotPassword = (email, userName) =>
  post('/auth/forgotPassword', userName ? { email, userName } : { email }, { auth: false });

/** The signed-in user and hospital as the server has them now. */
export const getLiveSession = () => get('/auth/session');

export const changePassword = ({ oldPassword, newPassword }) => {
  const s = getSession();
  return post('/auth/changePassword', {
    email: s.email,
    userName: s.userName,
    oldPassword,
    newPassword,
  });
};

// --- Lists ---
export const getPatients = async () =>
  flattenList(await post('/patient/list'), 'patientList');

export const getAppointments = async () =>
  flattenList(await post('/appointment/list'));

/** Create, or update when `appointment.ID` is set. */
export const saveAppointment = appointment =>
  post('/appointment/add', appointment);

export const getTodos = async () => flattenList(await post('/todo/list'));

// The doc says `todo`; the server reads `taskText`. Send both so the text is never saved empty.
export const addTodo = (todo, completed = false) =>
  post('/todo/add', { todo, taskText: todo, completed });

export const getUsers = async () =>
  flattenList(await post('/manage/hospital/listUsers', { email: hospitalEmail() }));

export const getCreditHistory = async () =>
  flattenList(
    await post('/manage/hospital/creditHistory', { email: hospitalEmail() }),
  );

// Can this doctor start a new procedure? The server answers 4020 when credits have run out; that
// answer carries the same counts, so it is returned as a result, not thrown.
export const NO_CREDITS_CODE = 4020;
export const checkCredits = async () => {
  try {
    return (await post('/patient/checkCredits')) || {};
  } catch (e) {
    if (e.code === NO_CREDITS_CODE) return { ...(e.data || {}), sufficient: false };
    throw e;
  }
};

// --- Procedure record (one record per patient, all stages) ---
/** Cancels an open procedure; the server refunds its credit. */
export const cancelPatient = (id, reason) =>
  post('/patient/cancel', reason ? { ID: id, reason } : { ID: id });
export const openPatient = id => post('/patient/open', { ID: id });

/** Create (no ID) or update (ID set). Resolves with the patient ID. */
export const savePatient = record => post('/patient/save', record);

// Notifications are read live (never cached): the bell and its list need the server.
export const getNotifications = () => post('/notification/list', { limit: 30 });
export const getUnreadCount = () => post('/notification/unreadCount');
export const markNotificationRead = id => post('/notification/markRead', { id });
export const markAllNotificationsRead = () => post('/notification/markAllRead');
export const registerPushToken = (token, platform) =>
  post('/notification/registerToken', { token, platform });
export const unregisterPushToken = token => post('/notification/unregisterToken', { token });
