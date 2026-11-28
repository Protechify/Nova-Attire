import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import Text from '../ui/AppText';

export default function PickupMeasurementChoice({ checked, onChange }) {
  const t = useT();
  return <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} accessibilityLabel={t('flow.measureAtPickup')} onPress={() => onChange(!checked)} style={({ pressed }) => ({ padding: 16, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: checked ? colors.primary : colors.border, borderRadius: 14, backgroundColor: checked ? colors.tileTint : colors.surface, opacity: pressed ? 0.8 : 1 })}>
    <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={26} color={colors.primary} />
    <View style={{ flex: 1, gap: 5 }}><Text style={{ color: colors.text, fontWeight: '600', fontSize: 16 }}>{t('flow.measureAtPickup')}</Text><Text style={{ color: colors.textMuted, fontSize: 13, lineHeight: 20 }}>{t('flow.measureAtPickupHint')}</Text></View>
  </Pressable>;
}
