import { Stack } from 'expo-router';

export default function PlanoEstudosLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="gerar" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
