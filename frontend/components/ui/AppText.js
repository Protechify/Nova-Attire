import { forwardRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import { fontFor, fonts } from '../../constants/typography';
import { useLanguageStore } from '../../store/languageStore';

// Apply the same font families to every screen, including Tamil text.
const AppText = forwardRef(function AppText({ style, ...props }, ref) {
  const language = useLanguageStore((s) => s.language);
  const resolved = StyleSheet.flatten(style) || {};
  const weight = String(resolved.fontWeight || '');
  const family = resolved.fontFamily || '';
  const role = /700|800|900|bold/i.test(weight) || (family.includes('Bold') && !family.includes('SemiBold')) ? 'bold'
    : /500|600/.test(weight) || /SemiBold/.test(family) ? 'semi' : 'regular';
  const fontFamily = language !== 'ta' && family === fonts.display ? fonts.display : fontFor(language, role);
  return <Text ref={ref} {...props} style={[style, { fontFamily }]} />;
});
export default AppText;
