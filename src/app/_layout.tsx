import { Stack } from 'expo-router';

import { Iskali } from '@/constants/iskali-theme';
import { CoordinationProvider } from '@/context/coordination-context';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { VolunteerProvider } from '@/context/volunteer-context';

export default function RootLayout() {
  return (
    <AuthProvider>
      <VolunteerProvider>
        <CoordinationProvider>
          <RootNavigator />
        </CoordinationProvider>
      </VolunteerProvider>
    </AuthProvider>
  );
}

function RootNavigator() {
  const { role } = useAuth();
  const homeRoute =
    role === 'coordination'
      ? '/coordination/home'
      : role === 'volunteer'
        ? '/volunteer/home'
        : '/';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Iskali.background },
      }}>
      <Stack.Protected guard={role === null} redirectTo={homeRoute}>
        <Stack.Screen name="index" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="verify-code" />
        <Stack.Screen name="reset-password" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'volunteer'} redirectTo="/">
        <Stack.Screen name="volunteer" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'coordination'} redirectTo="/">
        <Stack.Screen name="coordination" />
      </Stack.Protected>
      <Stack.Protected guard={false}>
        <Stack.Screen name="explore" />
      </Stack.Protected>
    </Stack>
  );
}
