import Text from './AppText';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';

export default function CustomDesignCard({ category, onPress, style }) {
  const t = useT();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('custom.title')}
      style={({ pressed }) => [
        styles.card,
        pressed ? styles.cardPressed : null,
        style,
      ]}
    >
      <View style={styles.iconCircle}>
        <Ionicons name="cut-outline" size={26} color={colors.goldLight} />
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.title}>{t('custom.title')}</Text>
        <Text style={styles.subtitle}>{t('custom.subtitle')}</Text>
        <Text style={styles.action}>{t('custom.create')}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.gold} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 22,
    borderTopRightRadius: 44,
    backgroundColor: colors.primaryDeep,
    borderWidth: 2,
    borderColor: colors.gold,
    borderStyle: 'dashed',
  },
  cardPressed: {
    opacity: 0.85,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    color: colors.goldLight,
    fontSize: typeScale.body,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 3,
    color: colors.surface,
    fontSize: typeScale.small,
    fontFamily: fonts.ui,
    lineHeight: 21,
  },
  action: { color: colors.goldLight, fontWeight: '700', fontSize: 14, marginTop: 12 },
});
