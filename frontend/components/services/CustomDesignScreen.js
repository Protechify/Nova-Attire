import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import AppButton from '../ui/AppButton';
import ThreadRule from '../ui/ThreadRule';
import { MAX_DESIGN_PHOTOS } from '../../services/customDesign';

const PICKER_OPTIONS = {
  mediaTypes: ['images'],
  quality: 0.7,
  maxWidth: 1200,
  maxHeight: 1200,
};

export default function CustomDesignScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const categoryParam = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const category = categoryParam || 'Custom Design';
  const t = useT();
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState([]);
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [picking, setPicking] = useState(false);
  const [clothChoice, setClothChoice] = useState(null);

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/services/women-tailoring');
    }
  };

  const pick = async (camera) => {
    if (picking || photos.length >= MAX_DESIGN_PHOTOS) return;
    setPicking(true);
    try {
      if (camera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(t('custom.permissionTitle'), t('custom.permissionBody'));
          return;
        }
      }
      const result = camera
        ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync({ ...PICKER_OPTIONS, allowsMultipleSelection: true, selectionLimit: MAX_DESIGN_PHOTOS - photos.length });
      if (!result.canceled && result.assets?.length) {
        setPhotos((current) => [...new Set([...current, ...result.assets.map((asset) => asset.uri)])].slice(0, MAX_DESIGN_PHOTOS));
      }
    } catch {
      Alert.alert('NOVA attire', t('custom.errorPick'));
    } finally { setPicking(false); }
  };
  const handleCamera = () => pick(true);
  const handleGallery = () => pick(false);

  const handlePhotoNext = () => {
    if (!photos.length && !description.trim()) {
      Alert.alert('NOVA attire', t('custom.requireReference'));
      return;
    }
    setStep(2);
  };

  const handleClothNext = () => {
    if (!clothChoice) {
      Alert.alert('NOVA attire', t('custom.clothRequired'));
      return;
    }
    router.push({
      pathname: '/services/pickup-booking',
      params: {
        service: category,
        mode: clothChoice === 'have' ? 'existing' : 'catalog',
        customPhoto: photos[0] || '',
        customPhotos: JSON.stringify(photos),
        customDescription: description.trim(),
        customQuantity: String(quantity),
        customDesign: 'true',
      },
    });
  };

  const steps = [
    { key: 1, labelKey: 'custom.stepPhoto' },
    { key: 2, labelKey: 'custom.stepCloth' },
    { key: 3, labelKey: 'custom.stepPickup' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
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
          <Text style={styles.brand}>NOVA <Text style={{ color: colors.gold }}>attire</Text></Text>
          <Text style={styles.headerTitle}>{t('custom.title')}</Text>
          <View style={styles.categoryBadge}>
            <Ionicons name="pricetag-outline" size={13} color={colors.goldLight} />
            <Text style={styles.categoryBadgeText}>{/blouse/i.test(category) ? t('womenTailoring.blouse') : /chudi/i.test(category) ? t('womenTailoring.chudidhar') : category}</Text>
          </View>
          <Text style={styles.headerSubtitle}>{t('custom.subtitle')}</Text>
          <ThreadRule style={styles.headerRule} tickCount={28} />
        </View>

        <View style={styles.content}>
          <View style={styles.stepper}>
            {steps.map((item, index) => {
              const active = step >= item.key;
              const done = step > item.key;
              return (
                <View key={item.key} style={styles.stepItem}>
                  <View style={styles.stepMarkerRow}>
                    <View
                      style={[
                        styles.stepDot,
                        active ? styles.stepDotActive : null,
                        done ? styles.stepDotDone : null,
                      ]}
                    >
                      {done ? (
                        <Ionicons name="checkmark" size={13} color={colors.primaryDeep} />
                      ) : (
                        <Text
                          style={[
                            styles.stepNumber,
                            active ? styles.stepNumberActive : null,
                          ]}
                        >
                          {item.key}
                        </Text>
                      )}
                    </View>
                    {index < steps.length - 1 ? (
                      <View
                        style={[
                          styles.stepLine,
                          step > item.key ? styles.stepLineDone : null,
                        ]}
                      />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      active ? styles.stepLabelActive : null,
                    ]}
                  >
                    {t(item.labelKey)}
                  </Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.stepCount}>
            {t('custom.stepOf', { current: step, total: 3 })}
          </Text>

          {step === 1 ? (
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>{t('custom.photoTitle')}</Text>
              <Text style={styles.panelHint}>{t('custom.photoHint')}</Text>

              {photos.length > 0 ? (
                <View style={styles.photoGrid}>
                {photos.map((photo, index) => (
                <View key={photo} style={styles.previewWrap}>
                  <Image
                    source={{ uri: photo }}
                    style={styles.preview}
                    resizeMode="contain"
                    accessibilityLabel={t('custom.referenceNumber', { number: index + 1 })}
                  />
                  <View style={styles.previewActions}>
                    <Pressable
                      onPress={() => setPhotos((current) => current.filter((uri) => uri !== photo))}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`${t('custom.remove')} ${index + 1}`}
                      style={({ pressed }) => [
                        styles.previewAction,
                        pressed ? styles.previewActionPressed : null,
                      ]}
                    >
                      <Ionicons name="trash-outline" size={16} color={colors.error} />
                      <Text style={styles.previewActionTextDanger}>
                        {t('custom.remove')}
                      </Text>
                    </Pressable>
                  </View>
                </View>
                ))}
                </View>
              ) : null}
              {photos.length < MAX_DESIGN_PHOTOS ? (
                <View style={styles.uploadBox}>
                  <View style={styles.uploadIcon}>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={30}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.uploadButtons}>
                    <Pressable
                      onPress={handleCamera}
                      disabled={picking}
                      accessibilityRole="button"
                      accessibilityLabel={t('custom.camera')}
                      style={({ pressed }) => [
                        styles.uploadButton,
                        pressed ? styles.uploadButtonPressed : null,
                      ]}
                    >
                      <Ionicons name="camera-outline" size={18} color={colors.primary} />
                      <Text style={styles.uploadButtonText}>
                        {t('custom.camera')}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={handleGallery}
                      disabled={picking}
                      accessibilityRole="button"
                      accessibilityLabel={t('custom.gallery')}
                      style={({ pressed }) => [
                        styles.uploadButton,
                        pressed ? styles.uploadButtonPressed : null,
                      ]}
                    >
                      <Ionicons name="images-outline" size={18} color={colors.primary} />
                      <Text style={styles.uploadButtonText}>
                        {t('custom.gallery')}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              <Text style={styles.panelHint}>{t('custom.photoCount', { count: photos.length, max: MAX_DESIGN_PHOTOS })}</Text>
              <Text style={[styles.panelTitle, { marginTop: 24 }]}>{t('custom.description')}</Text>
              <Text style={styles.panelHint}>{t('custom.descriptionHint')}</Text>
              <TextInput accessibilityLabel={t('custom.description')} value={description} onChangeText={setDescription} placeholder={t('custom.descriptionPlaceholder')} placeholderTextColor={colors.textMuted} multiline maxLength={2000} textAlignVertical="top" style={styles.descriptionInput} />
              <View style={styles.quantityRow}>
                <Text style={styles.panelTitle}>{t('custom.quantity')}</Text>
                <View style={styles.quantityButtons}>
                  <Pressable accessibilityRole="button" accessibilityLabel={t('custom.decrease')} disabled={quantity <= 1} onPress={() => setQuantity((value) => Math.max(1, value - 1))} style={styles.counter}><Text>−</Text></Pressable>
                  <Text accessibilityLiveRegion="polite">{quantity}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={t('custom.increase')} disabled={quantity >= 99} onPress={() => setQuantity((value) => Math.min(99, value + 1))} style={styles.counter}><Text>+</Text></Pressable>
                </View>
              </View>
              <Text style={styles.panelHint}>{t('custom.quoteNote')}</Text>

              <AppButton
                label={t('custom.photoNext')}
                icon="arrow-forward"
                onPress={handlePhotoNext}
                disabled={picking}
                style={styles.stepCta}
              />
            </View>
          ) : null}

          {step === 2 ? (
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>{t('custom.clothTitle')}</Text>
              <Text style={styles.panelHint}>{t('custom.clothHint')}</Text>

              {[
                {
                  key: 'have',
                  titleKey: 'custom.haveCloth',
                  descKey: 'custom.haveClothDesc',
                  icon: 'shirt-outline',
                },
                {
                  key: 'need',
                  titleKey: 'custom.needCloth',
                  descKey: 'custom.needClothDesc',
                  icon: 'storefront-outline',
                },
              ].map((option) => {
                const selected = clothChoice === option.key;
                return (
                  <Pressable
                    key={option.key}
                    onPress={() => setClothChoice(option.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={t(option.titleKey)}
                    style={({ pressed }) => [
                      styles.choiceRow,
                      selected ? styles.choiceRowSelected : null,
                      pressed ? styles.choiceRowPressed : null,
                    ]}
                  >
                    <View
                      style={[
                        styles.choiceIcon,
                        selected ? styles.choiceIconSelected : null,
                      ]}
                    >
                      <Ionicons
                        name={option.icon}
                        size={20}
                        color={selected ? colors.primaryDeep : colors.primary}
                      />
                    </View>
                    <View style={styles.choiceCopy}>
                      <Text style={styles.choiceTitle}>{t(option.titleKey)}</Text>
                      <Text style={styles.choiceDesc}>{t(option.descKey)}</Text>
                    </View>
                    <Ionicons
                      name={selected ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={selected ? colors.primary : colors.textMuted}
                    />
                  </Pressable>
                );
              })}

              <AppButton
                label={t('custom.clothNext')}
                icon="arrow-forward"
                onPress={handleClothNext}
                style={styles.stepCta}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  brand: { color: colors.goldLight, fontSize: 26, fontFamily: fonts.display, marginTop: 20 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  descriptionInput: { minHeight: 140, borderWidth: 1, borderColor: colors.primaryMuted, borderRadius: 14, padding: 14, marginTop: 12, backgroundColor: colors.background, color: colors.text, fontSize: 16 },
  quantityRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginVertical: 18 },
  quantityButtons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  counter: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.tileTint },
  safeArea: {
    flex: 1,
    backgroundColor: colors.primaryDeep,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingBottom: 34,
  },
  header: {
    backgroundColor: colors.primaryDeep,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomRightRadius: 48,
    borderBottomWidth: 3,
    borderBottomColor: colors.gold,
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
    opacity: 0.75,
  },
  headerTitle: {
    marginTop: 18,
    color: colors.surface,
    fontSize: typeScale.title,
    fontFamily: fonts.display,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: colors.primaryMuted,
  },
  categoryBadgeText: {
    color: colors.goldLight,
    fontSize: 11,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  headerSubtitle: {
    marginTop: 6,
    maxWidth: 320,
    color: colors.goldLight,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
    lineHeight: 19,
  },
  headerRule: {
    marginTop: 14,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
  },
  stepper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepItem: {
    flex: 1,
  },
  stepMarkerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  stepDotActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  stepDotDone: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  stepNumber: {
    color: colors.textMuted,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  stepNumberActive: {
    color: colors.primaryDeep,
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: 6,
  },
  stepLineDone: {
    backgroundColor: colors.gold,
  },
  stepLabel: {
    marginTop: 7,
    color: colors.textMuted,
    fontSize: typeScale.small,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
  },
  stepLabelActive: {
    color: colors.text,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  stepCount: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: typeScale.small,
    fontFamily: fonts.ui,
  },
  panel: {
    marginTop: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  panelTitle: {
    color: colors.text,
    fontSize: typeScale.subheading,
    fontFamily: fonts.display,
  },
  panelHint: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
    lineHeight: 19,
  },
  uploadBox: {
    marginTop: 18,
    alignItems: 'center',
    padding: 22,
    borderRadius: 14,
    backgroundColor: colors.tileTint,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primaryMuted,
  },
  uploadIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  uploadButtonPressed: {
    opacity: 0.75,
  },
  uploadButtonText: {
    color: colors.primary,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  previewWrap: {
    width: '47%',
    marginTop: 18,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.tileTint,
  },
  preview: {
    width: '100%',
    height: 180,
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
  },
  previewAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.errorSurface,
  },
  previewActionPressed: {
    opacity: 0.75,
  },
  previewActionTextDanger: {
    color: colors.error,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  stepCta: {
    marginTop: 22,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
    minHeight: 56,
  },
  choiceRowSelected: {
    borderColor: colors.gold,
    backgroundColor: colors.tileTint,
  },
  choiceRowPressed: {
    opacity: 0.85,
  },
  choiceIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  choiceIconSelected: {
    borderColor: colors.gold,
    backgroundColor: colors.goldLight,
  },
  choiceCopy: {
    flex: 1,
  },
  choiceTitle: {
    color: colors.text,
    fontSize: typeScale.body,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  choiceDesc: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: typeScale.small,
    fontFamily: fonts.ui,
    lineHeight: 16,
  },
});
