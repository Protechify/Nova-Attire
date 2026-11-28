import Text from './AppText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../constants/colors';
import { makeT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import { useLanguageStore } from '../../store/languageStore';

export default function AddedToCartModal({
  visible,
  productName,
  onGoToCart,
  onDismiss,
}) {
  const language = useLanguageStore((state) => state.language);
  const t = makeT(language);
  const slide = useRef(new Animated.Value(30)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      slide.setValue(30);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(slide, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slide, fade]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <Pressable
        style={styles.scrim}
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel={t('product.continueShopping')}
      >
        <Animated.View
          style={[
            styles.card,
            {
              opacity: fade,
              transform: [{ translateY: slide }],
            },
          ]}
        >
          <Pressable onPress={() => {}} style={styles.cardInner}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={34} color={colors.primaryDeep} />
            </View>

            <Text style={styles.title}>{t('product.addedToCart')}</Text>

            {productName ? (
              <Text style={styles.productName} numberOfLines={2}>
                {productName}
              </Text>
            ) : null}

            <Pressable
              onPress={onGoToCart}
              accessibilityRole="button"
              accessibilityLabel={t('cart.goToCart')}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed ? styles.buttonPressed : null,
              ]}
            >
              <Ionicons
                name="bag-handle-outline"
                size={18}
                color={colors.goldLight}
              />
              <Text style={styles.primaryButtonText}>{t('cart.goToCart')}</Text>
            </Pressable>

            <Pressable
              onPress={onDismiss}
              accessibilityRole="button"
              accessibilityLabel={t('product.continueShopping')}
              style={({ pressed }) => [
                styles.ghostButton,
                pressed ? styles.buttonPressed : null,
              ]}
            >
              <Text style={styles.ghostButtonText}>
                {t('product.continueShopping')}
              </Text>
            </Pressable>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(31, 20, 48, 0.62)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 20,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.gold,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  cardInner: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 22,
  },
  checkCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  title: {
    marginTop: 16,
    color: colors.text,
    fontSize: typeScale.heading,
    fontFamily: fonts.display,
    textAlign: 'center',
  },
  productName: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
    textAlign: 'center',
    lineHeight: 19,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    minHeight: 48,
    marginTop: 22,
    borderRadius: 999,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  primaryButtonText: {
    color: colors.goldLight,
    fontSize: typeScale.body,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  ghostButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: 46,
    marginTop: 10,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ghostButtonText: {
    color: colors.primary,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
  },
  buttonPressed: {
    opacity: 0.82,
  },
});
