import { createContext, useContext, useState, type PropsWithChildren } from 'react';

export type AppRole = 'volunteer' | 'coordination';

type RoleContextValue = {
  role: AppRole | null;
  signIn: (role: AppRole) => void;
  signOut: () => void;
};

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: PropsWithChildren) {
  const [role, setRole] = useState<AppRole | null>(null);

  return (
    <RoleContext.Provider
      value={{
        role,
        signIn: setRole,
        signOut: () => setRole(null),
      }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const value = useContext(RoleContext);
  if (!value) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return value;
}
