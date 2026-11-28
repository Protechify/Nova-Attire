import Text from './AppText';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { colors } from '../../constants/colors';
import { useLanguageStore } from '../../store/languageStore';
import { fontFor, typeScale } from '../../constants/typography';

export default function AppButton({
  label,
  onPress,
  icon,
  variant = 'primary',
  accessibilityLabel,
  style,
  disabled = false,
}) {
  const language = useLanguageStore((s) => s.language);
  const fonts = { ui: fontFor(language), uiBold: fontFor(language, 'bold') };
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      style={({ pressed }) => [
        styles.base,
        isPrimary && styles.primary,
        isDanger && styles.danger,
        variant === 'ghost' && styles.ghost,
        pressed && styles.pressed,
        disabled && { opacity: 0.55 },
        style,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={18}
          color={isPrimary ? colors.goldLight : isDanger ? colors.error : colors.primary}
        />
      ) : null}
      <Text
        style={[
          styles.label,
          { fontFamily: fonts.uiBold },
          isPrimary && styles.labelPrimary,
          isDanger && styles.labelDanger,
          variant === 'ghost' && styles.labelGhost,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    borderRadius: 999,
  },
  primary: {
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  danger: {
    backgroundColor: colors.errorSurface,
    borderWidth: 1,
    borderColor: '#F3D0CD',
    borderRadius: 14,
  },
  ghost: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.82,
  },
  label: {
    fontSize: typeScale.body,
    
    fontWeight: '700',
  },
  labelPrimary: {
    color: colors.goldLight,
  },
  labelDanger: {
    color: colors.error,
  },
  labelGhost: {
    color: colors.primary,
  },
});
