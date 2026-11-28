import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCustomerStore } from '../../store/customerStore';
import { measurementKey } from '../../data/measurementFields';
import { Choice, Copy, ui } from '../workflow/WorkflowUI';
import AppButton from '../ui/AppButton';
import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts } from '../../constants/typography';
import { validateServiceArea } from '../../services/locationValidation';
import { useBookingStore } from '../../store/bookingStore';
import { useLocationStore } from '../../store/locationStore';
import ThreadRule from '../ui/ThreadRule';
import { readCustomDesign } from '../../services/customDesign';
import DesignReferenceSummary from '../ui/DesignReferenceSummary';
import PickupMeasurementChoice from './PickupMeasurementChoice';
import { measurementPlan, tailoringStatuses } from '../../services/measurementPlan';

const TIME_OPTIONS = [
  '09:00 AM',
  '11:00 AM',
  '02:00 PM',
  '04:00 PM',
  '06:00 PM',
];

function formatDateLabel(date, index, t) {
  if (index === 0) return t('pickup.today');
  if (index === 1) return t('pickup.tomorrow');
  return date.toDateString();
}

export default function PickupBookingScreen() {
  const router = useRouter();
  const t = useT();
  const params = useLocalSearchParams();
  const serviceParam = Array.isArray(params.service)
    ? params.service[0]
    : params.service;
  const modeParam = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const customDesign = readCustomDesign(params);
  const serviceTitle = serviceParam || 'Shirt';
  const isCatalogVisit = modeParam === 'catalog';

  const profile = useCustomerStore((state) => state.profile);
  const garment = measurementKey(serviceTitle);
  const savedMeasurement = useCustomerStore((state) => state.measurements[garment]);
  const preference = useCustomerStore((state) => state.measurementPreferences[garment]);
  const setPreference = useCustomerStore((state) => state.setMeasurementPreference);
  const [atPickup, setAtPickup] = useState(preference === 'pickup');
  useEffect(() => { setAtPickup(preference === 'pickup'); }, [preference]);
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [address, setAddress] = useState(profile ? `${profile.address}, ${profile.pincode}` : '');
  const [landmark, setLandmark] = useState(profile?.landmark || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [instructions, setInstructions] = useState('');
  const [locationStatus, setLocationStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [bookingReference, setBookingReference] = useState('');
  const storedLocation = useLocationStore((state) => state.location);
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
        label: formatDateLabel(date, index, t),
        value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      };
    });
  }, [t]);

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
    let selectedMeasurements;
    try { selectedMeasurements = measurementPlan(garment, atPickup, savedMeasurement); }
    catch { nextErrors.measurements = t('flow.measurementsRequired'); }

    if (!name.trim()) {
      nextErrors.name = t('pickup.enterName');
    }

    const normalizedPhone = phone.replace(/\D/g, '');
    if (!normalizedPhone) {
      nextErrors.phone = t('pickup.errPhoneRequired');
    } else if (normalizedPhone.length < 10 || normalizedPhone.length > 15) {
      nextErrors.phone = t('pickup.invalidPhone');
    }

    if (!address.trim()) {
      nextErrors.address = isCatalogVisit
        ? t('pickup.errVisitAddress')
        : t('pickup.errPickupAddress');
    }

    if (!selectedDate) {
      nextErrors.date = isCatalogVisit
        ? t('pickup.errCatalogDate')
        : t('pickup.errPickupDate');
    }

    if (!selectedTime) {
      nextErrors.time = isCatalogVisit
        ? t('pickup.errCatalogTime')
        : t('pickup.errPickupTime');
    }

    const selectedHour = { '09:00 AM': 9, '11:00 AM': 11, '02:00 PM': 14, '04:00 PM': 16, '06:00 PM': 18 }[selectedTime];
    if (selectedDate && selectedHour !== undefined && new Date(`${selectedDate}T${String(selectedHour).padStart(2, '0')}:00:00`).getTime() <= Date.now()) {
      nextErrors.time = t('flow.slotError');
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
      nextErrors.location = t('pickup.errOutsideArea');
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
      name: name.trim(),
      phone: normalizedPhone,
      instructions: instructions.trim(),
      ...selectedMeasurements,
      ...customDesign,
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
      statuses: tailoringStatuses(isCatalogVisit, selectedMeasurements.measurementStatus === 'pending'),
      timestamps: tailoringStatuses(isCatalogVisit, selectedMeasurements.measurementStatus === 'pending').map((_, index) => index === 0 ? 'Just now' : ''),
    });

    setBookingReference(reference);
  };

  const locationMessage = () => {
    if (!locationStatus) {
      return t('pickup.locDefault');
    }

    if (!locationStatus.isValid) {
      return isCatalogVisit
        ? t('pickup.locOutsideCatalog')
        : t('pickup.locOutsidePickup');
    }

    if (locationStatus.distanceKm !== null) {
      return t('pickup.locInsideKm', { km: locationStatus.distanceKm });
    }

    return t('pickup.locInside');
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
              {t('flow.requested')}
            </Text>
            <Text style={styles.successDescription}>
              {t('flow.requestedHint')}
            </Text>

            <View style={styles.referenceBox}>
              <Text style={styles.referenceLabel}>{t('pickup.reference')}</Text>
              <Text style={styles.referenceValue}>{bookingReference}</Text>
            </View>

            <View style={styles.successStatusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                {t('custom.awaitingShop')}
              </Text>
            </View>

            <DesignReferenceSummary design={customDesign} />
            {atPickup ? <Text style={{ color: colors.primaryDeep, lineHeight: 23, marginVertical: 12 }}>{t('flow.measurementPending')}</Text> : null}
            <Pressable
              onPress={() => router.replace('/home')}
              accessibilityRole="button"
              accessibilityLabel={t('pickup.returnHome')}
              style={({ pressed }) => [
                styles.successButton,
                pressed ? styles.successButtonPressed : null,
              ]}
            >
              <Text style={styles.successButtonText}>
                {t('pickup.backToHome')}
              </Text>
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
                accessibilityLabel={t('common.back')}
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
              {isCatalogVisit ? t('pickup.catalogTitle') : t('pickup.title')}
            </Text>
            <Text style={styles.headerSubtitle}>
              {isCatalogVisit
                ? t('pickup.catalogSubtitle')
                : t('pickup.subtitle')}
            </Text>
            <ThreadRule style={styles.headerRule} tickCount={30} />
          </View>

          <View style={styles.content}>
            <DesignReferenceSummary design={customDesign} />
            <View style={ui.card}>
              <Copy title>{t('flow.measurements')}</Copy>
              {!atPickup ? <>
                <Copy>{t(savedMeasurement ? 'flow.savedMeasurement' : 'flow.measurementsRequired')}</Copy>
                <AppButton variant="ghost" label={t('flow.editMeasurements')} onPress={() => router.push({ pathname: '/measurements', params: { garment } })} />
              </> : <Copy>{t('flow.measurementPending')}</Copy>}
              <PickupMeasurementChoice checked={atPickup} onChange={(checked) => { setAtPickup(checked); setPreference(garment, checked ? 'pickup' : 'manual'); clearError('measurements'); }} />
              {errors.measurements ? <Copy accessibilityRole="alert" style={{ color: colors.error }}>{errors.measurements}</Copy> : null}
            </View>
            <View style={styles.formCard}>
              <Text style={styles.formSectionTitle}>
                {t('pickup.contactDetails')}
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('pickup.name')}</Text>
                <TextInput
                  value={name}
                  onChangeText={(value) => {
                    setName(value);
                    clearError('name');
                  }}
                  placeholder={t('pickup.enterName')}
                  placeholderTextColor="#9AA5AA"
                  style={[styles.input, errors.name ? styles.inputError : null]}
                  accessibilityLabel={t('pickup.name')}
                />
                {errors.name ? (
                  <Text style={styles.errorText}>{errors.name}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('pickup.phone')}</Text>
                <TextInput
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(value);
                    clearError('phone');
                  }}
                  placeholder={t('pickup.phonePlaceholder')}
                  placeholderTextColor="#9AA5AA"
                  keyboardType="phone-pad"
                  style={[styles.input, errors.phone ? styles.inputError : null]}
                  accessibilityLabel={t('pickup.phone')}
                />
                {errors.phone ? (
                  <Text style={styles.errorText}>{errors.phone}</Text>
                ) : null}
              </View>

              <Text style={[styles.formSectionTitle, styles.sectionSpacing]}>
                {isCatalogVisit
                  ? t('pickup.visitAddressSection')
                  : t('pickup.pickupAddressSection')}
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('pickup.address')}</Text>
                <TextInput
                  value={address}
                  onChangeText={(value) => {
                    setAddress(value);
                    clearError('address');
                    clearError('location');
                  }}
                  placeholder={t('pickup.addressPlaceholder')}
                  placeholderTextColor="#9AA5AA"
                  multiline
                  style={[
                    styles.input,
                    styles.textArea,
                    errors.address || errors.location ? styles.inputError : null,
                  ]}
                  accessibilityLabel={t('pickup.address')}
                />
                {errors.address ? (
                  <Text style={styles.errorText}>{errors.address}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('pickup.landmark')}</Text>
                <TextInput
                  value={landmark}
                  onChangeText={setLandmark}
                  placeholder={t('pickup.landmarkPlaceholder')}
                  placeholderTextColor="#9AA5AA"
                  style={styles.input}
                  accessibilityLabel={t('pickup.landmark')}
                />
              </View>

              <Pressable
                onPress={() => router.push('/location/pick')}
                accessibilityRole="button"
                accessibilityLabel={t('pickup.chooseOnMap')}
                style={({ pressed }) => [
                  styles.locationButton,
                  pressed ? styles.locationButtonPressed : null,
                ]}
              >
                <Ionicons name="map-outline" size={17} color={colors.primary} />
                <Text style={styles.locationButtonText}>
                  {t('pickup.chooseOnMap')}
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
                {isCatalogVisit
                  ? t('pickup.visitScheduleSection')
                  : t('pickup.scheduleSection')}
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  {isCatalogVisit
                    ? t('pickup.preferredCatalogDate')
                    : t('pickup.date')}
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
                      accessibilityLabel={t('pickup.selectOption', {
                        name: date.label,
                      })}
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
                    ? t('pickup.preferredCatalogTime')
                    : t('pickup.time')}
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
                      accessibilityLabel={t('pickup.selectOption', {
                        name: time,
                      })}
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
                <Text style={styles.fieldLabel}>{t('pickup.notes')}</Text>
                <TextInput
                  value={instructions}
                  onChangeText={setInstructions}
                  placeholder={t('pickup.instructionsPlaceholder')}
                  placeholderTextColor="#9AA5AA"
                  multiline
                  style={[styles.input, styles.textArea]}
                  accessibilityLabel={t('pickup.notes')}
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
                {isCatalogVisit ? t('pickup.catalogNote') : t('pickup.note')}
              </Text>
            </View>

            <Pressable
              onPress={handleConfirm}
              accessibilityRole="button"
              accessibilityLabel={
                isCatalogVisit
                  ? t('pickup.confirmCatalogA11y')
                  : t('pickup.confirmA11y')
              }
              style={({ pressed }) => [
                styles.confirmButton,
                pressed ? styles.confirmButtonPressed : null,
              ]}
            >
              <Text style={styles.confirmButtonText}>
                {isCatalogVisit ? t('pickup.confirmCatalog') : t('pickup.confirm')}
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
    backgroundColor: colors.primaryDeep,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingBottom: 40,
  },
  header: {
    backgroundColor: colors.primaryDeep,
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
  photoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(217, 166, 60, 0.18)',
    borderWidth: 1,
    borderColor: colors.gold,
  },
  photoChipThumb: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: colors.primaryMuted,
  },
  photoChipText: {
    color: colors.goldLight,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  headerTitle: {
    marginTop: 10,
    color: colors.surface,
    fontSize: 29,
    fontFamily: fonts.display,
  },
  headerSubtitle: {
    maxWidth: 340,
    marginTop: 8,
    color: colors.goldLight,
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 20,
  },
  headerRule: {
    marginTop: 14,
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
    borderColor: colors.border,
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
    backgroundColor: colors.tileTint,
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
    backgroundColor: colors.tileTint,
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
    borderColor: colors.border,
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
