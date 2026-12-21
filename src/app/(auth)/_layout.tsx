import { Stack } from 'expo-router';

import { Colors } from '@/constants/theme';

// Opening /register directly still puts log in underneath it, so back goes there.
export const unstable_settings = {
  initialRouteName: 'login',
};

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
