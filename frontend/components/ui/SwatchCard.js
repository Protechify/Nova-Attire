import Text from './AppText';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../constants/colors';
import { useLanguageStore } from '../../store/languageStore';
import { fontFor, fonts, typeScale } from '../../constants/typography';

export default function SwatchCard({
  image,
  eyebrow,
  subtitle,
  title,
  price,
  oldPrice,
  discount,
  stockLine,
  badge,
  ctaLabel,
  onPress,
  a11yLabel,
  compact = false,
  style,
}) {
  const language = useLanguageStore((s) => s.language);
  const eyebrowText = eyebrow || subtitle;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel || title}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        pressed && styles.cardPressed,
        style,
      ]}
    >
      <View style={[styles.imageBox, compact && styles.imageBoxCompact]}>
        <Image
          source={image}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel={title}
        />
        {discount ? (
          <View style={styles.discountBadge}>
            <Text style={styles.discountBadgeText}>{discount}</Text>
          </View>
        ) : null}
        {badge && !discount ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
        {badge && discount ? (
          <View style={[styles.badge, styles.badgeRight]}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        {eyebrowText ? (
          <Text style={[styles.eyebrow, { fontFamily: fontFor(language) }]} numberOfLines={1}>
            {eyebrowText}
          </Text>
        ) : null}

        <Text style={[styles.title, { fontFamily: fontFor(language, 'bold') }]} numberOfLines={2}>
          {title}
        </Text>

        {price ? (
          <View style={styles.priceRow}>
            <Text style={[styles.price, { fontFamily: fontFor(language, 'bold') }]}>{price}</Text>
            {oldPrice ? <Text style={styles.oldPrice}>{oldPrice}</Text> : null}
          </View>
        ) : null}

        {stockLine ? (
          <Text style={styles.stockLine}>{stockLine}</Text>
        ) : null}

        {ctaLabel ? (
          <View style={styles.cta} pointerEvents="none">
            <Text style={[styles.ctaText, { fontFamily: fontFor(language, 'bold') }]}>{ctaLabel}</Text>
            <Ionicons name="arrow-forward" size={14} color={colors.goldLight} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48.5%',
    marginBottom: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#1F1430',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    overflow: 'hidden',
  },
  cardCompact: {
    width: 168,
    marginBottom: 0,
  },
  cardPressed: {
    opacity: 0.88,
  },
  imageBox: {
    width: '100%',
    height: 160,
    backgroundColor: '#F4F0E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageBoxCompact: {
    height: 140,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#D8433B',
  },
  discountBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: colors.gold,
  },
  badgeRight: {
    left: undefined,
    right: 8,
  },
  badgeText: {
    color: colors.primaryDeep,
    fontSize: 10,
    
    fontWeight: '700',
  },
  body: {
    flex: 1,
    paddingHorizontal: 11,
    paddingTop: 10,
    paddingBottom: 12,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 11,
    
  },
  title: {
    marginTop: 3,
    color: colors.text,
    fontSize: typeScale.caption,
    
    fontWeight: '700',
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 7,
  },
  price: {
    color: colors.primary,
    fontSize: 15,
    
    fontWeight: '700',
  },
  oldPrice: {
    color: colors.textMuted,
    fontSize: 13,
    
    textDecorationLine: 'line-through',
  },
  stockLine: {
    marginTop: 5,
    color: '#C2410C',
    fontSize: 11,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
  },
  cta: {
    marginTop: 11,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  ctaText: {
    color: colors.goldLight,
    fontSize: typeScale.small,
    
    fontWeight: '700',
  },
});
