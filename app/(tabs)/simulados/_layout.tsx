import { Stack } from 'expo-router';

export default function SimuladosTabLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="criar" />
      <Stack.Screen name="criar-ia" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
