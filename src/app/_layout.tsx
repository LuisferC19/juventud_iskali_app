import { Stack } from 'expo-router';

import { Iskali } from '@/constants/iskali-theme';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Iskali.background },
      }}
    />
  );
}
