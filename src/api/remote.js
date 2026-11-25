import { post, getSession } from './client';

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

export const forgotPassword = email =>
  post('/auth/forgotPassword', { email }, { auth: false });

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

// --- Procedure record (one record per patient, all stages) ---
export const openPatient = id => post('/patient/open', { ID: id });

/** Create (no ID) or update (ID set). Resolves with the patient ID. */
export const savePatient = record => post('/patient/save', record);
