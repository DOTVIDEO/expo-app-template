import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        animation: 'fade',
        contentStyle: { backgroundColor: '#fff' },
        presentation: 'card',
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="auth" />
    </Stack>
  );
}
