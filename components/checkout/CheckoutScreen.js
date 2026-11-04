import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { validateServiceArea } from '../../services/locationValidation';
import { getCartCount, useCartStore } from '../../store/cartStore';
import { useLocationStore } from '../../store/locationStore';
import { useOrderStore } from '../../store/orderStore';

function parsePrice(price) {
  const numericValue = String(price).replace(/\D/g, '');
  return Number(numericValue) || 0;
}

function formatPrice(value) {
  const formattedValue = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `Rs. ${formattedValue}`;
}

export default function CheckoutScreen() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const addOrder = useOrderStore((state) => state.addOrder);
  const storedLocation = useLocationStore((state) => state.location);
  const clearLocation = useLocationStore((state) => state.clearLocation);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [locationStatus, setLocationStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [orderReference, setOrderReference] = useState('');

  useEffect(() => {
    if (!storedLocation) {
      return;
    }

    if (storedLocation.address) {
      setAddress(storedLocation.address);
    }

    if (storedLocation.landmark) {
      setLandmark(storedLocation.landmark);
    }

    setLocationStatus({
      isValid: true,
      distanceKm: storedLocation.distanceKm,
      source: storedLocation.source || 'map',
    });
    setErrors((current) => ({ ...current, location: undefined }));
  }, [storedLocation]);

  const cartCount = getCartCount(items);
  const subtotal = items.reduce(
    (total, item) => total + parsePrice(item.price) * item.quantity,
    0,
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/cart');
    }
  };

  const clearError = (field) => {
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleConfirmOrder = () => {
    if (items.length === 0) {
      Alert.alert('Nova Attire', 'Your cart is empty.');
      return;
    }

    const nextErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Enter your name';
    }

    const normalizedPhone = phone.replace(/\D/g, '');
    if (!normalizedPhone) {
      nextErrors.phone = 'Enter your contact number';
    } else if (normalizedPhone.length < 10 || normalizedPhone.length > 15) {
      nextErrors.phone = 'Enter a valid contact number';
    }

    if (!address.trim()) {
      nextErrors.address = 'Enter your delivery address';
    }

    const areaResult =
      storedLocation &&
      typeof storedLocation.latitude === 'number' &&
      typeof storedLocation.longitude === 'number'
        ? validateServiceArea({
            latitude: storedLocation.latitude,
            longitude: storedLocation.longitude,
          })
        : locationStatus && locationStatus.source === 'gps'
          ? locationStatus
          : validateServiceArea({ address });

    if (!areaResult.isValid) {
      nextErrors.location =
        'This address is outside the Kumbakonam 20 km service area.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const reference = `NV-O-${Date.now().toString().slice(-6)}`;

    addOrder({
      id: reference,
      reference,
      type: 'order',
      audience: 'Women',
      title: 'Ready-made Order',
      service: 'Women · Ready-made',
      bookingDate: new Date().toDateString(),
      scheduledDate: 'To be confirmed',
      address: landmark.trim() ? `${address} · ${landmark}` : address,
      latitude: storedLocation?.latitude ?? null,
      longitude: storedLocation?.longitude ?? null,
      distanceKm: storedLocation?.distanceKm ?? null,
      demo: false,
      currentStatus: 0,
      statuses: [
        'Order Confirmed',
        'Order Processing',
        'Packed',
        'Out for Delivery',
        'Delivered',
      ],
      timestamps: ['Just now', '', '', '', ''],
    });

    setOrderReference(reference);
    clearCart();
    clearLocation();
  };

  const locationMessage = () => {
    if (!locationStatus) {
      return 'Choose the exact delivery location on the map or enter an address inside the Kumbakonam service area.';
    }

    if (!locationStatus.isValid) {
      return 'Outside service area. Delivery is available within 20 km of Kumbakonam.';
    }

    if (locationStatus.distanceKm !== null) {
      return `Inside service area · ${locationStatus.distanceKm} km from service centre`;
    }

    return 'Inside the Kumbakonam 20 km service area.';
  };

  if (orderReference) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.successScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={38} color={colors.success} />
            </View>
            <Text style={styles.successTitle}>Order confirmed</Text>
            <Text style={styles.successDescription}>
              Your order has been confirmed successfully.
            </Text>

            <View style={styles.referenceBox}>
              <Text style={styles.referenceLabel}>Order reference</Text>
              <Text style={styles.referenceValue}>{orderReference}</Text>
            </View>

            <View style={styles.successStatusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Order Confirmed</Text>
            </View>

            <Pressable
              onPress={() => router.replace('/home')}
              accessibilityRole="button"
              accessibilityLabel="Return to home"
              style={({ pressed }) => [
                styles.successButton,
                pressed ? styles.successButtonPressed : null,
              ]}
            >
              <Text style={styles.successButtonText}>Back to home</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <Pressable
                onPress={handleBack}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={({ pressed }) => [
                  styles.backButton,
                  pressed ? styles.backButtonPressed : null,
                ]}
              >
                <Ionicons name="arrow-back" size={21} color={colors.goldLight} />
              </Pressable>

              <Text style={styles.headerTitle}>Checkout</Text>

              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{cartCount}</Text>
              </View>
            </View>

            <Text style={styles.headerSubtitle}>
              Confirm your delivery details to place the order.
            </Text>
          </View>

          <View style={styles.content}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Order summary</Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Items</Text>
                <Text style={styles.summaryValue}>{cartCount}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery</Text>
                <Text style={styles.summaryMuted}>At confirmation</Text>
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{formatPrice(subtotal)}</Text>
              </View>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.formSectionTitle}>Contact details</Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Full name</Text>
                <TextInput
                  value={name}
                  onChangeText={(value) => {
                    setName(value);
                    clearError('name');
                  }}
                  placeholder="Enter your name"
                  placeholderTextColor="#9AA5AA"
                  style={[styles.input, errors.name ? styles.inputError : null]}
                  accessibilityLabel="Full name"
                />
                {errors.name ? (
                  <Text style={styles.errorText}>{errors.name}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Contact number</Text>
                <TextInput
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(value);
                    clearError('phone');
                  }}
                  placeholder="Enter your mobile number"
                  placeholderTextColor="#9AA5AA"
                  keyboardType="phone-pad"
                  style={[styles.input, errors.phone ? styles.inputError : null]}
                  accessibilityLabel="Contact number"
                />
                {errors.phone ? (
                  <Text style={styles.errorText}>{errors.phone}</Text>
                ) : null}
              </View>

              <Text style={[styles.formSectionTitle, styles.sectionSpacing]}>
                Delivery address
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Complete address</Text>
                <TextInput
                  value={address}
                  onChangeText={(value) => {
                    setAddress(value);
                    clearError('address');
                    clearError('location');
                  }}
                  placeholder="House number, street, area, city"
                  placeholderTextColor="#9AA5AA"
                  multiline
                  style={[
                    styles.input,
                    styles.textArea,
                    errors.address || errors.location ? styles.inputError : null,
                  ]}
                  accessibilityLabel="Complete address"
                />
                {errors.address ? (
                  <Text style={styles.errorText}>{errors.address}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Landmark</Text>
                <TextInput
                  value={landmark}
                  onChangeText={setLandmark}
                  placeholder="Nearby landmark"
                  placeholderTextColor="#9AA5AA"
                  style={styles.input}
                  accessibilityLabel="Landmark"
                />
              </View>

              <Pressable
                onPress={() => router.push('/location/pick')}
                accessibilityRole="button"
                accessibilityLabel="Choose exact delivery location on map"
                style={({ pressed }) => [
                  styles.locationButton,
                  pressed ? styles.locationButtonPressed : null,
                ]}
              >
                <Ionicons name="map-outline" size={17} color={colors.primary} />
                <Text style={styles.locationButtonText}>
                  Choose exact delivery location on map
                </Text>
              </Pressable>

              <View
                style={[
                  styles.areaStatus,
                  locationStatus && !locationStatus.isValid
                    ? styles.areaStatusInvalid
                    : null,
                  locationStatus && locationStatus.isValid
                    ? styles.areaStatusValid
                    : null,
                ]}
              >
                <Ionicons
                  name={
                    locationStatus && !locationStatus.isValid
                      ? 'alert-circle-outline'
                      : 'shield-checkmark-outline'
                  }
                  size={18}
                  color={
                    locationStatus && !locationStatus.isValid
                      ? colors.error
                      : colors.primary
                  }
                />
                <Text
                  style={[
                    styles.areaStatusText,
                    locationStatus && !locationStatus.isValid
                      ? styles.areaStatusTextInvalid
                      : null,
                  ]}
                >
                  {locationMessage()}
                </Text>
              </View>

              {errors.location ? (
                <Text style={styles.errorText}>{errors.location}</Text>
              ) : null}
            </View>

            <View style={styles.noteCard}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.noteText}>
                Payment is not included in this demonstration phase. Your order
                will be confirmed without online payment.
              </Text>
            </View>

            <Pressable
              onPress={handleConfirmOrder}
              accessibilityRole="button"
              accessibilityLabel="Confirm order"
              style={({ pressed }) => [
                styles.confirmButton,
                pressed ? styles.confirmButtonPressed : null,
              ]}
            >
              <Text style={styles.confirmButtonText}>Confirm order</Text>
              <Ionicons name="arrow-forward" size={19} color={colors.goldLight} />
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingBottom: 40,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.primaryMuted,
  },
  backButtonPressed: {
    backgroundColor: '#2E5B6B',
  },
  countBadge: {
    minWidth: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 9,
    borderRadius: 17,
    backgroundColor: colors.primaryMuted,
  },
  countBadgeText: {
    color: colors.goldLight,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  headerSubtitle: {
    marginTop: 14,
    color: '#C6D4D8',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 19,
  },
  content: {
    paddingHorizontal: 17,
    paddingTop: 18,
  },
  summaryCard: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  summaryTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    marginBottom: 13,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  summaryValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  summaryMuted: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE1',
  },
  totalLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  totalValue: {
    color: '#9A721F',
    fontSize: 19,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  formCard: {
    marginTop: 16,
    padding: 17,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  formSectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  sectionSpacing: {
    marginTop: 22,
  },
  fieldGroup: {
    marginTop: 14,
  },
  fieldLabel: {
    marginBottom: 7,
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FCFBF8',
    color: colors.text,
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: colors.error,
    backgroundColor: '#FFF9F8',
  },
  errorText: {
    marginTop: 6,
    color: colors.error,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 44,
    marginTop: 13,
    borderRadius: 13,
    backgroundColor: '#EEF3F4',
    borderWidth: 1,
    borderColor: '#D7E3E6',
  },
  locationButtonPressed: {
    backgroundColor: '#E1ECEE',
  },
  locationButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  areaStatus: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 12,
    padding: 11,
    borderRadius: 13,
    backgroundColor: '#EEF3F4',
  },
  areaStatusValid: {
    backgroundColor: colors.successSurface,
  },
  areaStatusInvalid: {
    backgroundColor: colors.errorSurface,
  },
  areaStatusText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
  areaStatusTextInvalid: {
    color: colors.error,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 15,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#EEF3F4',
  },
  noteText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
  confirmButton: {
    height: 54,
    marginTop: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  confirmButtonPressed: {
    backgroundColor: colors.primaryMuted,
  },
  confirmButtonText: {
    color: colors.goldLight,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  successScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: colors.background,
  },
  successCard: {
    alignItems: 'center',
    padding: 26,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  successIcon: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 38,
    backgroundColor: colors.successSurface,
  },
  successTitle: {
    marginTop: 18,
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    textAlign: 'center',
  },
  successDescription: {
    marginTop: 8,
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 19,
    textAlign: 'center',
  },
  referenceBox: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 15,
    backgroundColor: '#FCF6E7',
    borderWidth: 1,
    borderColor: '#EED9A7',
  },
  referenceLabel: {
    color: '#8B681D',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  referenceValue: {
    marginTop: 6,
    color: colors.primary,
    fontSize: 22,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 1,
  },
  successStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 17,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  statusText: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  successButton: {
    width: '100%',
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  successButtonPressed: {
    backgroundColor: colors.primaryMuted,
  },
  successButtonText: {
    color: colors.goldLight,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
});
