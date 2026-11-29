import type { ClassBlock, Room, SecretaryAccount, Session } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4002/api';
const RELATIONAL_API_URL =
  process.env.NEXT_PUBLIC_RELATIONAL_API_URL ?? 'http://localhost:4001/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init?: RequestInit,
  baseUrl = API_URL,
): Promise<T> {
  let session: Session | null = null;
  if (typeof window !== 'undefined') {
    try {
      session = JSON.parse(
        localStorage.getItem('aula_uv_session') ?? 'null',
      ) as Session | null;
    } catch {
      session = null;
    }
  }
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.accessToken) {
    headers.set('Authorization', `Bearer ${session.accessToken}`);
  }
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let message = `Error ${response.status} al consultar el servidor.`;

    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) message = body.message.join(' ');
      if (typeof body.message === 'string') message = body.message;
    } catch {}

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const aulaApi = {
  iniciarSesion: (data: { correo: string; contrasena: string }) =>
    request<Session>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }, RELATIONAL_API_URL),

  registrarEstudiante: (data: {
    nombre: string;
    correo: string;
    contrasena: string;
    generacion: number;
  }) =>
    request<Session>('/auth/registro/estudiante', {
      method: 'POST',
      body: JSON.stringify(data),
    }, RELATIONAL_API_URL),

  recuperarContrasena: (correo: string) =>
    request<{ message?: string }>('/auth/recuperar-contrasena', {
      method: 'POST',
      body: JSON.stringify({ correo }),
    }, RELATIONAL_API_URL),

  clases: () => request<ClassBlock[]>('/seccion'),
  crearClase: (data: Partial<ClassBlock>) =>
    request<ClassBlock>('/seccion', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  eliminarClase: (id: string) =>
    request<void>(`/seccion/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  salas: () => request<Room[]>('/sala'),
  crearSala: (data: Omit<Room, 'id'>) =>
    request<Room>('/sala', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  eliminarSala: (id: string) =>
    request<void>(`/sala/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  secretarias: () =>
    request<SecretaryAccount[]>('/secretarias', undefined, RELATIONAL_API_URL),
  crearSecretaria: (data: {
    nombre: string;
    correo: string;
    contrasena: string;
  }) =>
    request<SecretaryAccount>('/secretarias', {
      method: 'POST',
      body: JSON.stringify(data),
    }, RELATIONAL_API_URL),
};
