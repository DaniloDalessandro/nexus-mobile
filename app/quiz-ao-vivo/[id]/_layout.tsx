import { Stack } from 'expo-router';

export default function LiveQuizIdLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="sala" />
      <Stack.Screen name="jogar" />
      <Stack.Screen name="ranking" />
      <Stack.Screen name="editar" />
    </Stack>
  );
}
