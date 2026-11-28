import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { useCustomerStore } from '../../store/customerStore';
import { useLocationStore } from '../../store/locationStore';
import { Copy } from '../workflow/WorkflowUI';

const actions = [
  { key: 'newOrder', icon: 'shirt', route: '/new-order', color: colors.primary },
  { key: 'measurements', icon: 'resize', route: '/measurements', color: colors.primaryMuted },
  { key: 'orders', icon: 'bag-check', route: '/bookings', color: colors.primaryDeep },
  { key: 'logistics', icon: 'car', route: '/pickup-delivery', color: colors.gold, dark: true },
];
export default function HomeScreen() {
  const router = useRouter(); const t = useT();
  const profile = useCustomerStore((s) => s.profile);
  const location = useLocationStore((s) => s.location);
  return <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <Image source={require('../../assets/images/nova-attire-monogram.png')} style={styles.logo} resizeMode="contain" />
        <View style={{ flex: 1 }}><Copy title style={styles.brand}>NOVA attire</Copy><Copy style={{ color: colors.goldLight }}>{t('splash.subtitle')}</Copy></View>
        <Pressable accessibilityRole="button" accessibilityLabel={t('profile.title')} onPress={() => router.push('/profile')} style={styles.profileIcon}><Ionicons name="person-circle-outline" size={30} color={colors.goldLight} /></Pressable>
      </View>
      <View style={styles.content}>
        <View style={styles.welcome}>
          <View style={styles.avatar}><Ionicons name="person" size={34} color={colors.primary} /></View>
          <View style={{ flex: 1, gap: 3 }}><Copy muted>{t('flow.welcome')}</Copy><Copy title>{profile?.name || t('flow.customer')}</Copy></View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('profile.edit')} onPress={() => router.push('/profile')} style={styles.profileIcon}><Ionicons name="chevron-forward" size={22} color={colors.primary} /></Pressable>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t('home.changeLocation')} onPress={() => router.push('/location/pick')} style={styles.location}><Ionicons name="location" size={18} color={colors.primary} /><Copy muted style={{ flex: 1 }} numberOfLines={2}>{location?.address}</Copy><Ionicons name="chevron-down" size={16} color={colors.primary} /></Pressable>
        <View style={styles.grid}>
          {actions.map((action) => <Pressable key={action.key} accessibilityRole="button" accessibilityLabel={t(`flow.${action.key}`)} onPress={() => router.push(action.route)} style={({ pressed }) => [styles.tile, { backgroundColor: action.color }, pressed && { opacity: 0.8 }]}>
            <Ionicons name={action.icon} size={42} color={action.dark ? colors.primaryDeep : colors.goldLight} />
            <Copy title style={[styles.title, { color: action.dark ? colors.primaryDeep : colors.onPrimary }]}>{t(`flow.${action.key}`)}</Copy>
          </Pressable>)}
        </View>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primaryDeep }, scroll: { flexGrow: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primaryDeep, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 2, borderBottomColor: colors.gold },
  logo: { width: 52, height: 64 }, brand: { color: colors.goldLight, fontSize: 24 }, profileIcon: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, gap: 16, flexGrow: 1 },
  welcome: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  avatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.tileTint, alignItems: 'center', justifyContent: 'center' },
  location: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 4, minHeight: 44 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 },
  tile: { width: '47%', minHeight: 172, borderRadius: 20, padding: 18, gap: 18, alignItems: 'center', justifyContent: 'center' },
  title: { textAlign: 'center', fontSize: 19, lineHeight: 28 },
});
