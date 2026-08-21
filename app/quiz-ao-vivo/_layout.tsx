import { Stack } from 'expo-router';

export default function LiveQuizLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="entrar" />
      <Stack.Screen name="criar" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
