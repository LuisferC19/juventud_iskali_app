export type AuthRole = 'volunteer' | 'coordination';

export type AuthUser = {
  id: number;
  correo: string;
  nombre: string;
  role: AuthRole;
  sede: string | null;
};

export function login(correo: string, password: string): Promise<AuthUser | null>;
export function sesion(): Promise<AuthUser | null>;
export function salir(): Promise<void>;
