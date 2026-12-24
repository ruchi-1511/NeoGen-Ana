import { BASE_URL, REQUEST_TIMEOUT_MS } from './config';
import { setServerReachable, isWorkOffline } from '../offline/network';
import { SESSION_MESSAGES } from '../utils/accountStatus';

export const SUCCESS_CODE = 2000;
// On a signed-in request these mean the saved login is no longer accepted; the server sends them
// with HTTP 200. 4001 is its "Invalid credentials", 2002 "no session".
const ENDED_CODES = [2002, 4001];
// Their own answers are shown on their screens and never sign the doctor out.
const AUTH_PATHS = [
  '/auth/login',
  '/auth/registration',
  '/auth/forgotPassword',
  '/auth/resetPassword',
  '/auth/changePassword',
];

export class ApiError extends Error {
  // `network` is true when the server could not be reached at all (no connection, timeout),
  // as opposed to the server answering with an error. Offline mode keys off this flag.
  // `data` keeps the server's `data` from a refusal (e.g. the credit counts sent with code 4020).
  constructor(message, code = 0, { network = false, data = null, status = 200 } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.network = network;
    this.data = data;
    this.status = status; // HTTP status of the answer (404 = the server has no such route)
  }
}

// Session used to add the Bearer token and loginEmail / loginUserName.
// AuthContext keeps it in sync; kept here so plain functions can read it.
let session = null;
export const setSession = value => {
  session = value;
};
export const getSession = () => session;

// Called when the server rejects the saved login, with the reason: 'expired', 'password_changed'
// or 'inactive'.
let onSessionEnded = null;
export const setSessionEndedHandler = fn => {
  onSessionEnded = fn;
};

/**
 * POST JSON to the API. Resolves with `data` when `code === 2000`,
 * otherwise throws ApiError(messageKey, code). Network problems and
 * timeouts also throw ApiError.
 * Pass `{ auth: false }` for public routes (login, forgot password).
 */
export const WORK_OFFLINE_MESSAGE = 'You are working offline. Go online in the menu to do this.';

// True when a reply belongs to the login still in use (not one signed out or replaced meanwhile).
const isStillSent = (token, path) =>
  Boolean(token && session && session.token === token && !AUTH_PATHS.includes(path));

// "Deactivated" only when the server says so (or forbids, 403); a plain 401 is an old sign-in.
const reasonFor = (status, serverReason) => {
  if (serverReason === 'PASSWORD_CHANGED') return 'password_changed';
  if (serverReason === 'SESSION_REVOKED' || serverReason === 'ACCOUNT_INACTIVE') return 'inactive';
  return status === 403 ? 'inactive' : 'expired';
};

// Tells the app, and stops the caller. Code 401 makes the upload queue pause.
const endSession = reason => {
  if (onSessionEnded) onSessionEnded(reason);
  throw new ApiError(SESSION_MESSAGES[reason], 401);
};

export const post = (path, body = {}, options = {}) => request('POST', path, body, options);

/** GET with the saved login; same answers and errors as `post`. */
export const get = path => request('GET', path);

async function request(method, path, body, { auth = true } = {}) {
  // "Work offline" is on: nothing leaves the phone. Treated like no connection, so reads use the
  // phone's copy and saves wait in the outbox, exactly as without signal.
  if (isWorkOffline()) {
    throw new ApiError(WORK_OFFLINE_MESSAGE, 0, { network: true });
  }
  const headers = { 'Content-Type': 'application/json' };
  const payload = { ...body };
  const sentToken = auth && session ? session.token : null;
  if (sentToken) {
    headers.Authorization = `Bearer ${sentToken}`;
    if (payload.loginEmail === undefined) {
      payload.loginEmail = session.email;
    }
    if (payload.loginUserName === undefined) {
      payload.loginUserName = session.userName;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let json;
  let status = 200;
  let answered = false;
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: method === 'GET' ? undefined : JSON.stringify(payload),
      signal: controller.signal,
    });
    answered = true;
    setServerReachable(true);
    status = res.status;
    json = await res.json();
  } catch (e) {
    // A rejected token can come back as HTTP 401 / 403 with a body that is not JSON.
    if (isStillSent(sentToken, path) && (status === 401 || status === 403)) {
      endSession(reasonFor(status));
    }
    // A reply that is not JSON still means the server answered; only silence means unreachable.
    if (!answered) setServerReachable(false);
    throw new ApiError(
      e && e.name === 'AbortError'
        ? 'The server took too long to respond.'
        : 'Cannot reach the server. Check your connection.',
      0,
      { network: true },
    );
  } finally {
    clearTimeout(timer);
  }

  if (isStillSent(sentToken, path)) {
    if (status === 401 || status === 403) {
      endSession(reasonFor(status, json && json.reason));
    }
    if (json && ENDED_CODES.includes(json.code)) {
      endSession('expired');
    }
  }
  if (!json || json.code !== SUCCESS_CODE) {
    throw new ApiError(
      (json && json.messageKey) || 'Something went wrong.',
      json ? json.code : 0,
      { data: (json && json.data) || null, status },
    );
  }
  return json.data;
}
