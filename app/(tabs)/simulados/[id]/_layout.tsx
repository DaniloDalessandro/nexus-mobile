import { Stack } from 'expo-router';

export default function SimuladoDetailLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="informacoes" />
      <Stack.Screen name="editar" />
      <Stack.Screen name="participar" />
      <Stack.Screen name="concluido" />
      <Stack.Screen name="ranking" />
      <Stack.Screen name="feedback" />
      <Stack.Screen name="convites" />
      <Stack.Screen name="gabarito" />
    </Stack>
  );
}
