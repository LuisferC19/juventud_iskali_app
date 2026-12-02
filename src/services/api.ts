import { Platform } from 'react-native';

const TOKEN_KEY = 'iskali_api_token';
const API_BASE_URL = process.env.EXPO_PUBLIC_ISKALI_API_URL?.replace(/\/+$/, '');
let webToken: string | null = null;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function readAccessToken() {
  if (Platform.OS === 'web') {
    return webToken;
  }

  const SecureStore = await import('expo-secure-store');
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function writeAccessToken(token: string) {
  if (Platform.OS === 'web') {
    webToken = token;
    return;
  }

  const SecureStore = await import('expo-secure-store');
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearAccessToken() {
  if (Platform.OS === 'web') {
    webToken = null;
    return;
  }

  const SecureStore = await import('expo-secure-store');
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function apiRequest<Response>(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  if (!API_BASE_URL) {
    throw new Error(
      'Falta configurar EXPO_PUBLIC_ISKALI_API_URL con la URL de la API de Juventud Iskali.',
    );
  }

  const token = await readAccessToken();
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: globalThis.Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      `No se pudo conectar con la API de Iskali en ${API_BASE_URL}. Verifica que Laravel esté iniciado y que la URL sea accesible desde este dispositivo.`,
    );
  }

  const responseText = await response.text();
  let payload: unknown;
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      payload = undefined;
    }
  }

  if (!response.ok) {
    throw new ApiError(errorMessage(payload, response.status), response.status);
  }

  if (payload === undefined) {
    throw new Error('La API devolvió una respuesta vacía o con formato no válido.');
  }

  return payload as Response;
}

function errorMessage(payload: unknown, status: number) {
  if (typeof payload !== 'object' || payload === null) {
    return `La API respondió con el estado ${status}.`;
  }

  if ('errors' in payload && typeof payload.errors === 'object' && payload.errors !== null) {
    const firstError = Object.values(payload.errors).find(
      (messages): messages is string[] =>
        Array.isArray(messages) && typeof messages[0] === 'string',
    )?.[0];
    if (firstError) {
      return firstError;
    }
  }

  if ('message' in payload && typeof payload.message === 'string') {
    return payload.message;
  }

  return `La API respondió con el estado ${status}.`;
}
