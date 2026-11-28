import {
  Marcellus_400Regular,
  useFonts,
} from '@expo-google-fonts/marcellus';
import {
  MuktaMalar_400Regular,
  MuktaMalar_600SemiBold,
  MuktaMalar_700Bold,
} from '@expo-google-fonts/mukta-malar';
import {
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
} from '@expo-google-fonts/outfit';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '../constants/colors';
import { useCustomerStore } from '../store/customerStore';
import { useOrderStore } from '../store/orderStore';
import { useBookingStore } from '../store/bookingStore';
import { useLanguageStore } from '../store/languageStore';
import { useAuthStore } from '../store/authStore';
import { usePreviewStore } from '../store/previewStore';

export const unstable_settings = { initialRouteName: 'index' };

const persistedStores = [useCustomerStore, useOrderStore, useBookingStore, useLanguageStore];
function useStoredDataReady() {
  const [ready, setReady] = useState(() => persistedStores.every((store) => store.persist.hasHydrated()));
  useEffect(() => {
    const check = () => setReady(persistedStores.every((store) => store.persist.hasHydrated()));
    const subscriptions = persistedStores.map((store) => store.persist.onFinishHydration(check));
    check();
    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, []);
  return ready;
}

export default function RootLayout() {
  const token = useAuthStore((s) => s.token);
  const previewActive = usePreviewStore((s) => s.active);
  const preview = __DEV__ && previewActive;
  // Local testing allows the location screen without a backend token.
  // Home and order routes still require explicit location confirmation.
  const localTesting = __DEV__ && process.env.EXPO_PUBLIC_UI_REVIEW !== 'false';
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);
  const locationConfirmed = useAuthStore((s) => s.locationConfirmed);
  const storedDataReady = useStoredDataReady();
  const [fontsLoaded, fontError] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Marcellus_400Regular,
    MuktaMalar_400Regular,
    MuktaMalar_600SemiBold,
    MuktaMalar_700Bold,
  });

  if ((!fontsLoaded && !fontError) || !storedDataReady) {
    return (
      <View
        style={{ flex: 1, backgroundColor: colors.primaryDeep }}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />

    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="splash" />
        <Stack.Protected guard={!token && !preview}>
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="forgot-password" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(token) || preview || localTesting}>
          <Stack.Protected guard={mustChangePassword}>
            <Stack.Screen name="change-password" />
          </Stack.Protected>
          <Stack.Protected guard={!mustChangePassword}>
          <Stack.Screen name="location/pick" />
          <Stack.Protected guard={locationConfirmed}>
            <Stack.Screen name="(main)" />
            <Stack.Screen name="customer-details" />
            <Stack.Screen name="new-order" />
            <Stack.Screen name="measurements" />
            <Stack.Screen name="pickup-delivery" />
            <Stack.Screen name="cart" />
            <Stack.Screen name="checkout" />
            <Stack.Screen name="product/[id]" />
            <Stack.Screen name="showcase/[id]" />
            <Stack.Screen name="services/men" />
            <Stack.Screen name="services/women" />
            <Stack.Screen name="services/women-tailoring" />
            <Stack.Screen name="services/tailoring-catalog" />
            <Stack.Screen name="services/fabric-choice" />
            <Stack.Screen name="services/custom-design" />
            <Stack.Screen name="services/pickup-booking" />
          </Stack.Protected>
          </Stack.Protected>
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
