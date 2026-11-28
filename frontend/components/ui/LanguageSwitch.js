import Text from './AppText';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../constants/colors';
import { makeT } from '../../constants/i18n';
import { fonts } from '../../constants/typography';
import { useLanguageStore } from '../../store/languageStore';

const OPTIONS = [
  { code: 'ta', label: 'தமிழ்' },
  { code: 'en', label: 'English' },
];

export default function LanguageSwitch({ compact = false, onSelect, style }) {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const markLanguageGateSeen = useLanguageStore(
    (state) => state.markLanguageGateSeen,
  );
  const t = makeT(language);

  const handleSelect = (code) => {
    setLanguage(code);
    markLanguageGateSeen();
    if (onSelect) {
      onSelect(code);
    }
  };

  return (
    <View
      style={[
        styles.wrap,
        compact && styles.wrapCompact,
        style,
      ]}
      accessibilityRole="radiogroup"
      accessibilityLabel={t('splash.chooseLanguage')}
    >
      {OPTIONS.map((option) => {
        const active = language === option.code;
        return (
          <Pressable
            key={option.code}
            onPress={() => handleSelect(option.code)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Language ${option.label}`}
            hitSlop={6}
            style={({ pressed }) => [
              styles.option,
              compact && styles.optionCompact,
              active ? styles.optionActive : null,
              pressed && !active ? styles.optionPressed : null,
            ]}
          >
            <Text
              style={[
                styles.optionText,
                compact && styles.optionTextCompact,
                active ? styles.optionTextActive : null,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: 12,
    padding: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(243,223,168,0.45)',
  },
  wrapCompact: {
    gap: 4,
    padding: 4,
    backgroundColor: colors.tileTint,
    borderColor: colors.border,
  },
  option: {
    minWidth: 108,
    minHeight: 44,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  optionCompact: {
    minWidth: 92,
    minHeight: 40,
    paddingHorizontal: 16,
  },
  optionActive: {
    backgroundColor: colors.gold,
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionText: {
    color: colors.goldLight,
    fontSize: 16,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
  },
  optionTextCompact: {
    color: colors.textMuted,
    fontSize: 14,
  },
  optionTextActive: {
    color: colors.primaryDeep,
  },
});
