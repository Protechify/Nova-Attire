import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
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
import { useBookingStore } from '../../store/bookingStore';
import { useLocationStore } from '../../store/locationStore';

const TIME_OPTIONS = [
  '09:00 AM',
  '11:00 AM',
  '02:00 PM',
  '04:00 PM',
  '06:00 PM',
];

function formatDateLabel(date, index) {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  return date.toDateString();
}

export default function PickupBookingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const serviceParam = Array.isArray(params.service)
    ? params.service[0]
    : params.service;
  const modeParam = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const serviceTitle = serviceParam || 'Shirt';
  const isCatalogVisit = modeParam === 'catalog';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [instructions, setInstructions] = useState('');
  const [locationStatus, setLocationStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [bookingReference, setBookingReference] = useState('');
  const storedLocation = useLocationStore((state) => state.location);
  const clearLocation = useLocationStore((state) => state.clearLocation);
  const addBooking = useBookingStore((state) => state.addBooking);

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

  const dateOptions = useMemo(() => {
    return Array.from({ length: 5 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() + index);
      return {
        id: `date-${index}`,
        label: formatDateLabel(date, index),
        value: date.toISOString().split('T')[0],
      };
    });
  }, []);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (isCatalogVisit) {
      router.replace('/services/fabric-choice');
    } else {
      router.replace('/services/men');
    }
  };

  const clearError = (field) => {
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleConfirm = () => {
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
      nextErrors.address = isCatalogVisit
        ? 'Enter your visit address'
        : 'Enter your pickup address';
    }

    if (!selectedDate) {
      nextErrors.date = isCatalogVisit
        ? 'Select a catalog visit date'
        : 'Select a pickup date';
    }

    if (!selectedTime) {
      nextErrors.time = isCatalogVisit
        ? 'Select a catalog visit time'
        : 'Select a pickup time';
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

    const reference = `${isCatalogVisit ? 'NV-C-' : 'NV-M-'}${Date.now()
      .toString()
      .slice(-6)}`;

    const audience =
      isCatalogVisit || modeParam === 'existing' ? 'Women' : 'Men';

    addBooking({
      id: reference,
      reference,
      type: isCatalogVisit ? 'catalog-visit' : 'pickup',
      audience,
      title: isCatalogVisit
        ? `${serviceTitle} Catalog Visit`
        : `${serviceTitle} Pickup`,
      service: isCatalogVisit
        ? `Women · ${serviceTitle} · Fabric Required`
        : `${audience} · ${serviceTitle}`,
      bookingDate: new Date().toDateString(),
      scheduledDate: `${selectedDate} · ${selectedTime}`,
      address: landmark.trim() ? `${address} · ${landmark}` : address,
      latitude: storedLocation?.latitude ?? null,
      longitude: storedLocation?.longitude ?? null,
      distanceKm: areaResult.distanceKm ?? null,
      demo: false,
      currentStatus: 0,
      statuses: isCatalogVisit
        ? [
            'Catalog Visit Confirmed',
            'Representative Assigned',
            'Representative on the Way',
            'Catalog Visit Completed',
            'Fabric Selected',
            'Tailoring in Progress',
            'Ready for Delivery',
            'Out for Delivery',
            'Delivered',
          ]
        : [
            'Booking Confirmed',
            'Pickup Scheduled',
            'Pickup Assigned',
            'Cloth Picked Up',
            audience === 'Women' ? 'Tailoring in Progress' : 'Processing',
            'Ready for Delivery',
            'Out for Delivery',
            'Delivered',
          ],
      timestamps: isCatalogVisit
        ? ['Just now', '', '', '', '', '', '', '', '']
        : ['Just now', '', '', '', '', '', '', ''],
    });

    setBookingReference(reference);
    clearLocation();
  };

  const locationMessage = () => {
    if (!locationStatus) {
      return 'Choose the exact location on the map or enter an address inside the Kumbakonam service area.';
    }

    if (!locationStatus.isValid) {
      return isCatalogVisit
        ? 'Outside service area. Catalog visits are available within 20 km of Kumbakonam.'
        : 'Outside service area. Pickups are available within 20 km of Kumbakonam.';
    }

    if (locationStatus.distanceKm !== null) {
      return `Inside service area · ${locationStatus.distanceKm} km from service centre`;
    }

    return 'Inside the Kumbakonam 20 km service area.';
  };

  if (bookingReference) {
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
            <Text style={styles.successTitle}>
              {isCatalogVisit ? 'Catalog visit confirmed' : 'Booking confirmed'}
            </Text>
            <Text style={styles.successDescription}>
              {isCatalogVisit
                ? `Your ${serviceTitle.toLowerCase()} fabric catalog visit has been scheduled.`
                : `Your ${serviceTitle.toLowerCase()} pickup has been scheduled.`}
            </Text>

            <View style={styles.referenceBox}>
              <Text style={styles.referenceLabel}>Booking reference</Text>
              <Text style={styles.referenceValue}>{bookingReference}</Text>
            </View>

            <View style={styles.successStatusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                {isCatalogVisit ? 'Catalog Visit Confirmed' : 'Booking Confirmed'}
              </Text>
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
            </View>

            <View style={styles.serviceBadge}>
              <Ionicons
                name={isCatalogVisit ? 'book-outline' : 'shirt-outline'}
                size={14}
                color={colors.goldLight}
              />
              <Text style={styles.serviceBadgeText}>{serviceTitle}</Text>
            </View>

            <Text style={styles.headerTitle}>
              {isCatalogVisit ? 'Book Fabric Catalog Visit' : 'Book a Pickup'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {isCatalogVisit
                ? 'Choose when our representative should bring the physical fabric catalog to your address.'
                : 'Tell us where and when our team should collect your clothing.'}
            </Text>
          </View>

          <View style={styles.content}>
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
                {isCatalogVisit ? 'Visit address' : 'Pickup address'}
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
                accessibilityLabel="Choose exact location on map"
                style={({ pressed }) => [
                  styles.locationButton,
                  pressed ? styles.locationButtonPressed : null,
                ]}
              >
                <Ionicons name="map-outline" size={17} color={colors.primary} />
                <Text style={styles.locationButtonText}>
                  Choose exact location on map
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

              <Text style={[styles.formSectionTitle, styles.sectionSpacing]}>
                {isCatalogVisit ? 'Visit schedule' : 'Pickup schedule'}
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  {isCatalogVisit
                    ? 'Preferred catalog visit date'
                    : 'Preferred pickup date'}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.optionList}
                >
                  {dateOptions.map((date) => (
                    <Pressable
                      key={date.id}
                      onPress={() => {
                        setSelectedDate(date.value);
                        clearError('date');
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Select ${date.label}`}
                      style={({ pressed }) => [
                        styles.optionChip,
                        selectedDate === date.value
                          ? styles.optionChipActive
                          : null,
                        pressed ? styles.optionChipPressed : null,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          selectedDate === date.value
                            ? styles.optionChipTextActive
                            : null,
                        ]}
                      >
                        {date.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
                {errors.date ? (
                  <Text style={styles.errorText}>{errors.date}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  {isCatalogVisit
                    ? 'Preferred catalog visit time'
                    : 'Preferred pickup time'}
                </Text>
                <View style={styles.timeGrid}>
                  {TIME_OPTIONS.map((time) => (
                    <Pressable
                      key={time}
                      onPress={() => {
                        setSelectedTime(time);
                        clearError('time');
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Select ${time}`}
                      style={({ pressed }) => [
                        styles.timeChip,
                        selectedTime === time ? styles.timeChipActive : null,
                        pressed ? styles.optionChipPressed : null,
                      ]}
                    >
                      <Text
                        style={[
                          styles.timeChipText,
                          selectedTime === time ? styles.optionChipTextActive : null,
                        ]}
                      >
                        {time}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                {errors.time ? (
                  <Text style={styles.errorText}>{errors.time}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Additional instructions</Text>
                <TextInput
                  value={instructions}
                  onChangeText={setInstructions}
                  placeholder="Any special instructions for our team"
                  placeholderTextColor="#9AA5AA"
                  multiline
                  style={[styles.input, styles.textArea]}
                  accessibilityLabel="Additional instructions"
                />
              </View>
            </View>

            <View style={styles.noteCard}>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color={colors.success}
              />
              <Text style={styles.noteText}>
                {isCatalogVisit
                  ? 'Our representative will bring the physical fabric catalog to your selected address. The catalog is not available digitally in the app.'
                  : 'No measurements are needed now. Our team will collect the clothing and handle the next steps.'}
              </Text>
            </View>

            <Pressable
              onPress={handleConfirm}
              accessibilityRole="button"
              accessibilityLabel={
                isCatalogVisit
                  ? 'Confirm catalog visit booking'
                  : 'Confirm pickup booking'
              }
              style={({ pressed }) => [
                styles.confirmButton,
                pressed ? styles.confirmButtonPressed : null,
              ]}
            >
              <Text style={styles.confirmButtonText}>
                {isCatalogVisit ? 'Confirm catalog visit' : 'Confirm pickup'}
              </Text>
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
    paddingTop: 12,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  serviceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 22,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: colors.primaryMuted,
  },
  serviceBadgeText: {
    color: colors.goldLight,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  headerTitle: {
    marginTop: 10,
    color: colors.surface,
    fontSize: 29,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    maxWidth: 340,
    marginTop: 8,
    color: '#C6D4D8',
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 20,
  },
  content: {
    paddingHorizontal: 17,
    paddingTop: 18,
  },
  formCard: {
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
  optionList: {
    gap: 8,
    paddingRight: 4,
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FCFBF8',
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionChipPressed: {
    opacity: 0.8,
  },
  optionChipText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  optionChipTextActive: {
    color: colors.goldLight,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FCFBF8',
    borderWidth: 1,
    borderColor: colors.border,
  },
  timeChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  timeChipText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 15,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.successSurface,
  },
  noteText: {
    flex: 1,
    color: colors.success,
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
