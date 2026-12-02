import { apiRequest, ApiError, clearAccessToken, readAccessToken, writeAccessToken } from './api';

export async function login(correo, password) {
  try {
    const result = await apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify({
        email: correo.trim().toLowerCase(),
        password,
      }),
    });
    await writeAccessToken(result.token);
    return result.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function sesion() {
  if (!(await readAccessToken())) {
    return null;
  }

  try {
    const result = await apiRequest('/me');
    return result.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await clearAccessToken();
      return null;
    }
    throw error;
  }
}

export async function salir() {
  if (!(await readAccessToken())) {
    return;
  }

  try {
    await apiRequest('/logout', { method: 'DELETE' });
  } finally {
    await clearAccessToken();
  }
}
