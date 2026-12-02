import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { Alert } from 'react-native';

import { salir, sesion, type AuthRole, type AuthUser } from '@/services/auth';

export type AppRole = AuthRole;

type AuthContextValue = {
  user: AuthUser | null;
  role: AppRole | null;
  isLoading: boolean;
  signIn: (user: AuthUser) => void;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    sesion().then((currentUser) => {
      if (active) {
        setUser(currentUser);
        setIsLoading(false);
      }
    }).catch((error: unknown) => {
      if (active) {
        setUser(null);
        setIsLoading(false);
        Alert.alert(
          'No se pudo validar la sesión',
          error instanceof Error ? error.message : 'Comprueba la conexión e inténtalo de nuevo.',
        );
      }
    });

    return () => {
      active = false;
    };
  }, []);

  async function signOut() {
    try {
      await salir();
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        isLoading,
        signIn: setUser,
        signOut,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return value;
}
