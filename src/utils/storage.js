const KEYS = {
  LOCAL_SESSION: 'ems_local_session',
  LOCAL_EMPLOYEES: 'localEmployees',
  LOCAL_TASKS: 'localTasks',
  RESET_REQUESTS: 'passwordResetRequests',
  REMEMBERED_EMAIL: 'rememberedEmail',
};

const readJson = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const generateId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const storage = {
  getSession: () => readJson(KEYS.LOCAL_SESSION, null),
  setSession: (session) => writeJson(KEYS.LOCAL_SESSION, session),
  clearSession: () => localStorage.removeItem(KEYS.LOCAL_SESSION),

  getEmployees: () => readJson(KEYS.LOCAL_EMPLOYEES, []),
  setEmployees: (employees) => writeJson(KEYS.LOCAL_EMPLOYEES, employees),

  getTasks: () => readJson(KEYS.LOCAL_TASKS, []),
  setTasks: (tasks) => writeJson(KEYS.LOCAL_TASKS, tasks),

  getResetRequests: () => readJson(KEYS.RESET_REQUESTS, []),
  setResetRequests: (requests) => writeJson(KEYS.RESET_REQUESTS, requests),

  getRememberedEmail: () => localStorage.getItem(KEYS.REMEMBERED_EMAIL) || '',
  setRememberedEmail: (email) => localStorage.setItem(KEYS.REMEMBERED_EMAIL, email),
  clearRememberedEmail: () => localStorage.removeItem(KEYS.REMEMBERED_EMAIL),
};
