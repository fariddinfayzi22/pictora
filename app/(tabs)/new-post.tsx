import { Redirect } from 'expo-router';

// This screen is never actually rendered — the tab press is intercepted
// in (tabs)/_layout.tsx to open the new-post modal instead.
export default function NewPostPlaceholder() {
  return <Redirect href="/(modals)/new-post" />;
}
