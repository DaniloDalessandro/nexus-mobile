import { Stack } from 'expo-router';

export default function PerfilTabLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="editar" />
      <Stack.Screen name="configuracoes" />
    </Stack>
  );
}
