import { Stack } from 'expo-router';

export default function AthletesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="add" options={{ presentation: 'modal' }} />
      <Stack.Screen name="[athleteId]" />
    </Stack>
  );
}
