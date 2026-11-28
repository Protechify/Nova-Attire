import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import { useAuthStore } from '../../store/authStore';
import { useCustomerStore } from '../../store/customerStore';
import { useBookingStore } from '../../store/bookingStore';
import { useOrderStore } from '../../store/orderStore';
import LanguageSwitch from '../ui/LanguageSwitch';
import ThreadRule from '../ui/ThreadRule';

export default function ProfileScreen() {
  const router = useRouter();
  const t = useT();
  const customerId = useAuthStore((s) => s.customerId);
  const logout = useAuthStore((s) => s.logout);
  const userOrders = useOrderStore((state) => state.orders);
  const profile = useCustomerStore((s) => s.profile);
  const bookings = useBookingStore((s) => s.bookings);
  const orderCount = userOrders.length;
  const bookingCount = bookings.filter((b) => b.type !== 'transport').length;
  const savedAddresses = profile ? [{ id: 'home', labelKey: 'profile.addressHome', address: [profile.address, profile.area, profile.city, profile.pincode].join(', '), landmark: profile.landmark, isDefault: true }] : [];

  const handleEditProfile = () => {
    router.push('/customer-details');
  };

  const handleAddAddress = () => {
    router.push('/customer-details');
  };

  const handleHelp = () => {
    const ownerPhone = '+919876543210';
    const displayPhone = '+91 98765 43210';

    Alert.alert(t('profile.helpTitleAlert'), t('profile.helpBody', { phone: displayPhone }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.callNow'),
        onPress: () => {
          Linking.openURL(`tel:${ownerPhone}`).catch(() => {
            Alert.alert(
              t('profile.dialerErrorTitle'),
              t('profile.dialerError'),
            );
          });
        },
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert(t('account.logout'), t('account.logoutHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('account.logout'),
        onPress: async () => { await logout(); router.replace('/login'); },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={36} color={colors.goldLight} />
          </View>

          <Text style={styles.profileName}>{profile?.name || t('flow.customer')}</Text>
          <Text style={styles.profileEmail}>{profile?.email || ''}</Text>
          <Text style={styles.profilePhone}>{profile?.phone || ''}</Text>
          <Text selectable style={styles.profileEmail}>{customerId}</Text>

          <Pressable
            onPress={handleEditProfile}
            accessibilityRole="button"
            accessibilityLabel={t('profile.edit')}
            style={({ pressed }) => [
              styles.editButton,
              pressed ? styles.editButtonPressed : null,
            ]}
          >
            <Ionicons name="create-outline" size={15} color={colors.primaryDeep} />
            <Text style={styles.editButtonText}>{t('profile.edit')}</Text>
          </Pressable>

          <ThreadRule style={styles.headerRule} tickCount={28} />
        </View>

        <View style={styles.content}>
          <View style={styles.statsRow}>
            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel={t('profile.myBookings')}
              style={({ pressed }) => [
                styles.statCard,
                pressed ? styles.statCardPressed : null,
              ]}
            >
              <Text style={styles.statValue}>{bookingCount}</Text>
              <Text style={styles.statLabel}>{t('profile.myBookings')}</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel={t('profile.myOrders')}
              style={({ pressed }) => [
                styles.statCard,
                pressed ? styles.statCardPressed : null,
              ]}
            >
              <Text style={styles.statValue}>{orderCount}</Text>
              <Text style={styles.statLabel}>{t('profile.myOrders')}</Text>
            </Pressable>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>
                {t('profile.personalInfo')}
              </Text>
              <Pressable
                onPress={handleEditProfile}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('profile.editAction')}
              >
                <Text style={styles.sectionAction}>
                  {t('profile.editAction')}
                </Text>
              </Pressable>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="person-outline" size={17} color={colors.primary} />
              </View>
              <View style={styles.infoCopy}>
                <Text style={styles.infoLabel}>{t('profile.fullName')}</Text>
                <Text style={styles.infoValue}>{profile?.name || t('flow.customer')}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="mail-outline" size={17} color={colors.primary} />
              </View>
              <View style={styles.infoCopy}>
                <Text style={styles.infoLabel}>{t('profile.email')}</Text>
                <Text style={styles.infoValue}>{profile?.email || ''}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="call-outline"
                  size={17}
                  color={colors.primary}
                />
              </View>
              <View style={styles.infoCopy}>
                <Text style={styles.infoLabel}>{t('profile.contact')}</Text>
                <Text style={styles.infoValue}>{profile?.phone || ''}</Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>
                {t('profile.savedAddresses')}
              </Text>
              <Pressable
                onPress={handleAddAddress}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('profile.addNew')}
              >
                <Text style={styles.sectionAction}>
                  {t('profile.addNew')}
                </Text>
              </Pressable>
            </View>

            {savedAddresses.map((savedAddress) => (
              <View key={savedAddress.id} style={styles.addressItem}>
                <View style={styles.addressIcon}>
                  <Ionicons
                    name={
                      savedAddress.id === 'home'
                        ? 'home-outline'
                        : 'business-outline'
                    }
                    size={18}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.addressCopy}>
                  <View style={styles.addressLabelRow}>
                    <Text style={styles.addressLabel}>
                      {t(savedAddress.labelKey)}
                    </Text>
                    {savedAddress.isDefault ? (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>
                          {t('profile.default')}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.addressValue}>
                    {savedAddress.address}
                  </Text>
                  <Text style={styles.addressLandmark}>
                    {savedAddress.landmark}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{t('profile.account')}</Text>

            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel={t('profile.ordersTitle')}
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : null,
              ]}
            >
              <View style={styles.menuIcon}>
                <Ionicons name="bag-outline" size={18} color={colors.primary} />
              </View>
              <View style={styles.menuCopy}>
                <Text style={styles.menuTitle}>{t('profile.ordersTitle')}</Text>
                <Text style={styles.menuSubtitle}>
                  {t('profile.ordersSubtitle')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel={t('profile.bookingsTitle')}
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : null,
              ]}
            >
              <View style={styles.menuIcon}>
                <Ionicons name="calendar-outline" size={18} color={colors.primary} />
              </View>
              <View style={styles.menuCopy}>
                <Text style={styles.menuTitle}>
                  {t('profile.bookingsTitle')}
                </Text>
                <Text style={styles.menuSubtitle}>
                  {t('profile.bookingsSubtitle')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel={t('profile.trackingTitle')}
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : null,
              ]}
            >
              <View style={styles.menuIcon}>
                <Ionicons
                  name="location-outline"
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={styles.menuCopy}>
                <Text style={styles.menuTitle}>
                  {t('profile.trackingTitle')}
                </Text>
                <Text style={styles.menuSubtitle}>
                  {t('profile.trackingSubtitle')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={handleHelp}
              accessibilityRole="button"
              accessibilityLabel={t('profile.helpTitle')}
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : null,
              ]}
            >
              <View style={styles.menuIcon}>
                <Ionicons
                  name="help-circle-outline"
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={styles.menuCopy}>
                <Text style={styles.menuTitle}>{t('profile.helpTitle')}</Text>
                <Text style={styles.menuSubtitle}>
                  {t('profile.helpSubtitle')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{t('profile.language')}</Text>
            <Text style={styles.languageSub}>{t('profile.languageSub')}</Text>
            <LanguageSwitch compact style={styles.languageSwitch} />
          </View>

          <View style={styles.serviceCard}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.gold} />
            <Text style={styles.serviceText}>{t('profile.serviceNote')}</Text>
          </View>

          <Pressable
            onPress={handleLogout}
            accessibilityRole="button"
            accessibilityLabel={t('profile.logout')}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed ? styles.logoutButtonPressed : null,
            ]}
          >
            <Ionicons name="log-out-outline" size={19} color={colors.error} />
            <Text style={styles.logoutText}>{t('profile.logout')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primaryDeep,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingBottom: 34,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.primaryDeep,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatar: {
    width: 84,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 42,
    backgroundColor: colors.primaryMuted,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  profileName: {
    marginTop: 14,
    color: colors.surface,
    fontSize: 23,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  profileEmail: {
    marginTop: 5,
    color: colors.goldLight,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
  },
  profilePhone: {
    marginTop: 3,
    color: colors.goldLight,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 15,
    paddingHorizontal: 13,
    minHeight: 40,
    borderRadius: 12,
    backgroundColor: colors.goldLight,
  },
  editButtonPressed: {
    opacity: 0.8,
  },
  editButtonText: {
    color: colors.primaryDeep,
    fontSize: typeScale.small,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  headerRule: {
    marginTop: 18,
    width: 220,
  },
  content: {
    paddingHorizontal: 17,
    paddingTop: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statCardPressed: {
    opacity: 0.88,
  },
  statValue: {
    color: colors.primary,
    fontSize: 24,
    fontFamily: fonts.display,
  },
  statLabel: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: typeScale.small,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
  },
  sectionCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typeScale.body,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  sectionAction: {
    color: '#9A721F',
    fontSize: typeScale.small,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 14,
  },
  infoIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.tileTint,
  },
  infoCopy: {
    flex: 1,
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: fonts.ui,
  },
  infoValue: {
    marginTop: 3,
    color: colors.text,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
  },
  addressItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addressIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#FCF6E7',
  },
  addressCopy: {
    flex: 1,
  },
  addressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  addressLabel: {
    color: colors.text,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  defaultBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: colors.successSurface,
  },
  defaultBadgeText: {
    color: colors.success,
    fontSize: 9,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  addressValue: {
    marginTop: 5,
    color: colors.text,
    fontSize: typeScale.small + 1,
    fontFamily: fonts.ui,
    lineHeight: 17,
  },
  addressLandmark: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: typeScale.small,
    fontFamily: fonts.ui,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 12,
    paddingVertical: 5,
    minHeight: 44,
  },
  menuRowPressed: {
    opacity: 0.7,
  },
  menuIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.tileTint,
  },
  menuCopy: {
    flex: 1,
  },
  menuTitle: {
    color: colors.text,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  menuSubtitle: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: fonts.ui,
    lineHeight: 14,
  },
  languageSub: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: typeScale.small,
    fontFamily: fonts.ui,
  },
  languageSwitch: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.tileTint,
  },
  serviceText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: typeScale.small,
    fontFamily: fonts.ui,
    lineHeight: 16,
  },
  logoutButton: {
    height: 50,
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: colors.errorSurface,
    borderWidth: 1,
    borderColor: '#F3D0CD',
  },
  logoutButtonPressed: {
    opacity: 0.8,
  },
  logoutText: {
    color: colors.error,
    fontSize: typeScale.body,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
});
