import { Stack } from 'expo-router';

export default function ModalsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, presentation: 'modal' }}>
      <Stack.Screen name="new-post" />
      <Stack.Screen name="new-story" />
      <Stack.Screen name="new-reel" />
      <Stack.Screen name="comments/[postId]" />
      <Stack.Screen name="likes/[postId]" />
      <Stack.Screen name="followers/[userId]" />
      <Stack.Screen name="following/[userId]" />
      <Stack.Screen name="share/[postId]" />
    </Stack>
  );
}
