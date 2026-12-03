import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { theme } from '../src/theme';
import { MobileStoreProvider } from '../src/store';

export default function RootLayout() {
  return (
    <MobileStoreProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.bgPrimary,
          },
          headerTintColor: theme.colors.textPrimary,
          contentStyle: {
            backgroundColor: theme.colors.bgPrimary,
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[slug]" options={{ title: 'Товар', headerBackTitle: 'Назад' }} />
        <Stack.Screen name="checkout" options={{ title: 'Оформление заказа' }} />
      </Stack>
    </MobileStoreProvider>
  );
}
