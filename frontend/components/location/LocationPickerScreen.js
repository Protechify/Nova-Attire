import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '../../store/authStore';
import { useCustomerStore } from '../../store/customerStore';
import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts } from '../../constants/typography';
import { searchAddresses } from '../../services/addressSearch';
import {
  SERVICE_CENTER,
  hasValidCoordinates,
  validateServiceArea,
} from '../../services/locationValidation';
import { useLocationStore } from '../../store/locationStore';
import ThreadRule from '../ui/ThreadRule';
import LeafletMapPicker from './LeafletMapPicker';

export default function LocationPickerScreen() {
  const router = useRouter();
  const t = useT();
  const confirmed = useAuthStore((s) => s.locationConfirmed);
  const confirmLocation = useAuthStore((s) => s.confirmLocation);
  const profile = useCustomerStore((s) => s.profile);
  const storedLocation = useLocationStore((state) => state.location);
  const initialLocation = hasValidCoordinates(storedLocation || {}) ? storedLocation : null;
  const saveLocation = useLocationStore((state) => state.setLocation);

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(() =>
    initialLocation
      ? { ...initialLocation }
      : {
          latitude: SERVICE_CENTER.latitude,
          longitude: SERVICE_CENTER.longitude,
          address: '',
          landmark: '',
        },
  );
  const [address, setAddress] = useState(storedLocation?.address || (profile ? [profile.address, profile.area, profile.city, profile.pincode].join(', ') : ''));
  const [locationChosen, setLocationChosen] = useState(Boolean(initialLocation));
  const [locating, setLocating] = useState(false);
  const [landmark, setLandmark] = useState(storedLocation?.landmark || profile?.landmark || '');
  const [resetToken, setResetToken] = useState(0);

  const distanceResult = validateServiceArea({
    latitude: selectedLocation.latitude,
    longitude: selectedLocation.longitude,
  });

  useEffect(() => {
    const normalizedQuery = query.trim();

    if (normalizedQuery.length < 3) {
      setSuggestions([]);
      setSearchError('');
      setIsSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError('');

      try {
        const results = await searchAddresses(normalizedQuery, {
          signal: controller.signal,
        });

        const serviceAreaResults = results.filter((result) =>
          validateServiceArea({
            latitude: result.latitude,
            longitude: result.longitude,
          }).isValid,
        );

        if (!controller.signal.aborted) {
          setSuggestions(serviceAreaResults);

          if (results.length > 0 && serviceAreaResults.length === 0) {
            setSearchError(t('location.errNoneInArea'));
          } else if (results.length === 0) {
            setSearchError(t('location.errNoMatch'));
          }
        }
      } catch (error) {
        if (!controller.signal.aborted && error?.name !== 'AbortError') {
          setSuggestions([]);
          setSearchError(t('location.errUnavailable'));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSuggestionPress = (suggestion) => {
    const result = validateServiceArea({
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
    });

    if (!result.isValid) {
      Alert.alert(
        t('location.alertOutsideTitle'),
        t('location.alertOutsideBody'),
      );
      return;
    }

    setLocationChosen(true);
    setSelectedLocation({
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
      address: suggestion.address,
      landmark,
    });
    setAddress(suggestion.address);
    setQuery(suggestion.name);
    setSuggestions([]);
    setSearchError('');
    setResetToken((current) => current + 1);
  };

  const handleMapLocationChange = (coordinates) => {
    const result = validateServiceArea(coordinates);

    setSearchError(result.isValid ? '' : t('location.errOutsideMap'));
    setLocationChosen(true);
    setSelectedLocation((current) => ({
      ...current,
      ...coordinates,
    }));
  };

  const handleUseCurrentLocation = async () => {
    if (locating) return;
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          t('location.alertPermissionTitle'),
          t('location.alertPermissionBody'),
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      const result = validateServiceArea(coordinates);
      setLocationChosen(true);
      setSelectedLocation((current) => ({ ...current, ...coordinates }));
      setResetToken((current) => current + 1);

      if (!result.isValid) {
        Alert.alert(
          t('location.alertOutsideTitle'),
          t('location.alertOutsideGps'),
        );
        return;
      }

      setSearchError('');
    } catch (error) {
      Alert.alert(
        t('location.alertUnavailableTitle'),
        t('location.alertUnavailableBody'),
      );
    } finally { setLocating(false); }
  };

  const handleConfirm = () => {
    if (!locationChosen) { setSearchError(t('location.mapHint')); return; }
    if (!distanceResult.isValid) {
      Alert.alert(
        t('location.alertOutsideTitle'),
        t('location.alertOutsideChoose'),
      );
      return;
    }

    if (!address.trim()) {
      Alert.alert(
        t('location.alertAddressTitle'),
        t('location.alertAddressBody'),
      );
      return;
    }

    saveLocation({
      latitude: selectedLocation.latitude,
      longitude: selectedLocation.longitude,
      address: address.trim(),
      landmark: landmark.trim(),
      distanceKm: distanceResult.distanceKm,
      source: 'map',
    });

    confirmLocation();
    if (confirmed && router.canGoBack()) router.back(); else router.replace('/');
  };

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
              {confirmed ? <Pressable
                onPress={() => router.back()}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={t('common.back')}
                style={({ pressed }) => [
                  styles.backButton,
                  pressed ? styles.backButtonPressed : null,
                ]}
              >
                <Ionicons name="arrow-back" size={21} color={colors.goldLight} />
              </Pressable> : <View style={styles.backButton} />}

              <Text style={styles.headerTitle}>{t(confirmed ? 'location.title' : 'account.location')}</Text>

              <View style={styles.backButton} />
            </View>

            <Text style={styles.headerSubtitle}>
              {t('location.subtitle')}
            </Text>
            <ThreadRule style={styles.headerRule} tickCount={30} />
          </View>

          <View style={styles.content}>
            <Text style={{ color: colors.primary, fontWeight: '600', marginBottom: 12 }}>{t('location.serviceArea')}</Text>
            {!confirmed ? <Text style={{ color: colors.textMuted, marginBottom: 14 }}>{t('account.locationHint')}</Text> : null}
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={19} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('location.searchPlaceholder')}
                placeholderTextColor="#9AA5AA"
                style={styles.searchInput}
                returnKeyType="search"
                autoCapitalize="words"
                autoCorrect={false}
                accessibilityLabel={t('location.search')}
              />
              {query ? (
                <Pressable
                  onPress={() => {
                    setQuery('');
                    setSuggestions([]);
                    setSearchError('');
                  }}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={t('location.clearSearch')}
                >
                  <Ionicons name="close-circle" size={19} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>

            {isSearching ? (
              <Text style={styles.searchStatus}>{t('location.searching')}</Text>
            ) : null}

            {searchError ? (
              <Text style={styles.searchError}>{searchError}</Text>
            ) : null}

            {suggestions.length > 0 ? (
              <View style={styles.suggestionList}>
                {suggestions.map((suggestion) => (
                  <Pressable
                    key={suggestion.id}
                    onPress={() => handleSuggestionPress(suggestion)}
                    accessibilityRole="button"
                    accessibilityLabel={t('location.selectSuggestion', {
                      name: suggestion.name,
                    })}
                    style={({ pressed }) => [
                      styles.suggestionRow,
                      pressed ? styles.suggestionRowPressed : null,
                    ]}
                  >
                    <View style={styles.suggestionIcon}>
                      <Ionicons name="location-outline" size={17} color={colors.primary} />
                    </View>
                    <View style={styles.suggestionCopy}>
                      <Text style={styles.suggestionName} numberOfLines={1}>
                        {suggestion.name}
                      </Text>
                      <Text style={styles.suggestionAddress} numberOfLines={2}>
                        {suggestion.address}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={styles.mapWrap}>
              <LeafletMapPicker
                height={310}
                selectedLocation={selectedLocation}
                resetToken={resetToken}
                onLocationChange={handleMapLocationChange}
              />
              <View style={styles.mapHint}>
                <Ionicons name="pin" size={14} color={colors.primary} />
                <Text style={styles.mapHintText}>{t('location.mapHint')}</Text>
              </View>
            </View>

            <View
              style={[
                styles.areaCard,
                !distanceResult.isValid ? styles.areaCardInvalid : null,
                distanceResult.isValid ? styles.areaCardValid : null,
              ]}
            >
              <Ionicons
                name={
                  distanceResult.isValid
                    ? 'shield-checkmark-outline'
                    : 'alert-circle-outline'
                }
                size={19}
                color={distanceResult.isValid ? colors.primary : colors.error}
              />
              <View style={styles.areaCopy}>
                <Text
                  style={[
                    styles.areaTitle,
                    !distanceResult.isValid ? styles.areaTitleInvalid : null,
                  ]}
                >
                  {!locationChosen ? t('location.chooseWithin') : distanceResult.isValid
                    ? t('location.insideTitle')
                    : t('location.outsideTitle')}
                </Text>
                <Text style={styles.areaText}>
                  {locationChosen && distanceResult.distanceKm !== null
                    ? t('location.distanceKm', {
                        km: distanceResult.distanceKm,
                      })
                    : t('location.chooseWithin')}
                </Text>
                <Text style={styles.areaCoordinates}>
                  {t('location.pinLabel', {
                    lat: selectedLocation.latitude.toFixed(5),
                    lng: selectedLocation.longitude.toFixed(5),
                  })}
                </Text>
              </View>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.fieldLabel}>{t('location.addressLabel')}</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder={t('location.addressPlaceholder')}
                placeholderTextColor="#9AA5AA"
                multiline
                style={styles.input}
                accessibilityLabel={t('location.addressLabel')}
              />

              <Text style={[styles.fieldLabel, styles.fieldSpacing]}>
                {t('location.landmark')}
              </Text>
              <TextInput
                value={landmark}
                onChangeText={setLandmark}
                placeholder={t('location.landmarkPlaceholder')}
                placeholderTextColor="#9AA5AA"
                style={styles.input}
                accessibilityLabel={t('location.landmark')}
              />

              <Pressable
                onPress={handleUseCurrentLocation}
                disabled={locating}
                accessibilityState={{ disabled: locating, busy: locating }}
                accessibilityRole="button"
                accessibilityLabel={t('location.useCurrent')}
                style={({ pressed }) => [
                  styles.currentLocationButton,
                  pressed ? styles.currentLocationButtonPressed : null,
                ]}
              >
                <Ionicons name="navigate" size={16} color={colors.primary} />
                <Text style={styles.currentLocationText}>
                  {t(locating ? 'location.locating' : 'location.useCurrent')}
                </Text>
              </Pressable>
            </View>

            <Pressable
              onPress={handleConfirm}
              disabled={!locationChosen || !distanceResult.isValid || !address.trim()}
              accessibilityState={{ disabled: !locationChosen || !distanceResult.isValid || !address.trim() }}
              accessibilityRole="button"
              accessibilityLabel={t('location.confirmSelected')}
              style={({ pressed }) => [
                styles.confirmButton,
                !locationChosen || !distanceResult.isValid || !address.trim() ? styles.confirmButtonDisabled : null,
                pressed && distanceResult.isValid
                  ? styles.confirmButtonPressed
                  : null,
              ]}
            >
              <Text style={styles.confirmButtonText}>{t('location.confirm')}</Text>
              <Ionicons name="checkmark" size={20} color={colors.goldLight} />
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
    fontSize: 18,
    fontFamily: fonts.display,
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
  headerSubtitle: {
    marginTop: 14,
    color: colors.goldLight,
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 19,
  },
  headerRule: {
    marginTop: 14,
  },
  content: {
    paddingHorizontal: 17,
    paddingTop: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    height: 50,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
  },
  searchStatus: {
    marginTop: 9,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
  },
  searchError: {
    marginTop: 9,
    color: colors.error,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
  suggestionList: {
    marginTop: 10,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EBE1',
  },
  suggestionRowPressed: {
    backgroundColor: '#FCFBF8',
  },
  suggestionIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.tileTint,
  },
  suggestionCopy: {
    flex: 1,
  },
  suggestionName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  suggestionAddress: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 15,
  },
  mapWrap: {
    marginTop: 16,
  },
  mapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  mapHintText: {
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
  },
  areaCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 16,
    padding: 13,
    borderRadius: 15,
    backgroundColor: colors.tileTint,
  },
  areaCardValid: {
    backgroundColor: colors.successSurface,
  },
  areaCardInvalid: {
    backgroundColor: colors.errorSurface,
  },
  areaCopy: {
    flex: 1,
  },
  areaTitle: {
    color: colors.primaryMuted,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  areaTitleInvalid: {
    color: colors.error,
  },
  areaText: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
  areaCoordinates: {
    marginTop: 5,
    color: colors.primary,
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  formCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  fieldSpacing: {
    marginTop: 15,
  },
  input: {
    minHeight: 48,
    marginTop: 8,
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
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 44,
    marginTop: 15,
    borderRadius: 13,
    backgroundColor: colors.tileTint,
    borderWidth: 1,
    borderColor: '#D7E3E6',
  },
  currentLocationButtonPressed: {
    backgroundColor: '#E1ECEE',
  },
  currentLocationText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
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
  confirmButtonDisabled: {
    opacity: 0.5,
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
});
