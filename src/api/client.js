import { BASE_URL, REQUEST_TIMEOUT_MS } from './config';

export const SUCCESS_CODE = 2000;

export class ApiError extends Error {
  constructor(message, code = 0) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

// Session used to add the Bearer token and loginEmail / loginUserName.
// AuthContext keeps it in sync; kept here so plain functions can read it.
let session = null;
export const setSession = value => {
  session = value;
};
export const getSession = () => session;

// Called when the server rejects the saved login (token expired or no longer valid).
export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.';
let onSessionExpired = null;
export const setSessionExpiredHandler = fn => {
  onSessionExpired = fn;
};

/**
 * POST JSON to the API. Resolves with `data` when `code === 2000`,
 * otherwise throws ApiError(messageKey, code). Network problems and
 * timeouts also throw ApiError.
 * Pass `{ auth: false }` for public routes (login, forgot password).
 */
export async function post(path, body = {}, { auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const payload = { ...body };
  if (auth && session) {
    headers.Authorization = `Bearer ${session.token}`;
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
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    status = res.status;
    json = await res.json();
  } catch (e) {
    // A rejected token can come back as HTTP 401 with a body that is not JSON.
    if (auth && session && status === 401) {
      if (onSessionExpired) onSessionExpired();
      throw new ApiError(SESSION_EXPIRED_MESSAGE, 401);
    }
    throw new ApiError(
      e && e.name === 'AbortError'
        ? 'The server took too long to respond.'
        : 'Cannot reach the server. Check your connection.',
    );
  } finally {
    clearTimeout(timer);
  }

  if (auth && session && status === 401) {
    if (onSessionExpired) onSessionExpired();
    throw new ApiError(SESSION_EXPIRED_MESSAGE, 401);
  }
  if (!json || json.code !== SUCCESS_CODE) {
    throw new ApiError(
      (json && json.messageKey) || 'Something went wrong.',
      json ? json.code : 0,
    );
  }
  return json.data;
}
