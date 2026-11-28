import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fontFor, typeScale } from '../../constants/typography';
import { useLanguageStore } from '../../store/languageStore';

export function Copy({ children, title, muted, style, ...props }) {
  const language = useLanguageStore((s) => s.language);
  return <Text {...props} style={[{ color: muted ? colors.textMuted : colors.text, fontFamily: fontFor(language, title ? 'bold' : 'regular'), fontSize: title ? typeScale.heading : typeScale.body, lineHeight: title ? 32 : 23 }, style]}>{children}</Text>;
}
export function Page({ title, subtitle, children }) {
  const router = useRouter(); const t = useT();
  return <SafeAreaView style={ui.safe} edges={['top', 'bottom']}><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.scroll}>
    <View style={ui.header}><Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={() => router.canGoBack() ? router.back() : router.replace('/home')} style={ui.back}><Ionicons name="arrow-back" size={24} color={colors.goldLight} /></Pressable><Copy title style={{ color: colors.goldLight }}>{title}</Copy>{subtitle ? <Copy style={{ color: colors.onPrimary }}>{subtitle}</Copy> : null}</View>
    <View style={ui.content}>{children}</View>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
export function Field({ label, ...props }) {
  const language = useLanguageStore((s) => s.language);
  return <View style={{ gap: 7 }}><Copy>{label}</Copy><TextInput {...props} accessibilityLabel={label} placeholderTextColor={colors.textMuted} style={[ui.input, { fontFamily: fontFor(language) }, props.multiline && { minHeight: 92, textAlignVertical: 'top' }]} /></View>;
}
export function Choice({ label, selected, onPress, icon }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => [ui.choice, selected && ui.selected, pressed && { opacity: 0.75 }]}>{icon ? <Ionicons name={icon} size={22} color={selected ? colors.goldLight : colors.primary} /> : null}<Copy style={{ color: selected ? colors.onPrimary : colors.primary }}>{label}</Copy></Pressable>;
}
export const ui = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primaryDeep }, scroll: { flexGrow: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primaryDeep, padding: 24, gap: 12, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  back: { width: 44, height: 44, justifyContent: 'center' }, content: { padding: 20, gap: 18, paddingBottom: 40 },
  card: { backgroundColor: colors.surface, padding: 18, gap: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  input: { minHeight: 52, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, fontSize: typeScale.body },
  choice: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 10 },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
});
