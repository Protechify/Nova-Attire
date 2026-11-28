import Text from './AppText';
import { StyleSheet, View } from 'react-native';

import { colors } from '../../constants/colors';
import { makeT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import { useLanguageStore } from '../../store/languageStore';

export default function SectionTitle({ titleKey, style, align = 'left' }) {
  const language = useLanguageStore((state) => state.language);
  const tActive = makeT(language);
  const tOther = makeT(language === 'en' ? 'ta' : 'en');

  return (
    <View
      style={[styles.wrap, align === 'center' && styles.center, style]}
    >
      <Text style={styles.primary}>{tActive(titleKey)}</Text>
      <Text style={styles.secondary}>{tOther(titleKey)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
  },
  center: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  primary: {
    color: colors.text,
    fontSize: typeScale.subheading,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  secondary: {
    marginTop: 2,
    color: colors.textMuted,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
  },
});
