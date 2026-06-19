import { Stack } from 'expo-router';

export default function SimuladosLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="criar" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
