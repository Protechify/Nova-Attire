import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { sampleBookings, sampleOrders } from '../../data/bookingsData';
import { useOrderStore } from '../../store/orderStore';

const SAVED_ADDRESSES = [
  {
    id: 'home',
    label: 'Home',
    address: '12, Main Road, Kumbakonam',
    landmark: 'Near Amman Temple',
    isDefault: true,
  },
  {
    id: 'work',
    label: 'Work',
    address: '4, Station Road, Kumbakonam',
    landmark: 'Opposite Bus Stand',
    isDefault: false,
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const userOrders = useOrderStore((state) => state.orders);
  const orderCount = userOrders.length + sampleOrders.length;
  const bookingCount = sampleBookings.length;

  const handleEditProfile = () => {
    Alert.alert(
      'Nova Attire',
      'Profile editing will be available in a later phase.',
    );
  };

  const handleAddAddress = () => {
    Alert.alert(
      'Nova Attire',
      'Saved address management will be available with the Location screen.',
    );
  };

  const handleHelp = () => {
    const ownerPhone = '+919876543210';
    const displayPhone = '+91 98765 43210';

    Alert.alert(
      'Nova Attire Help & Support',
      `Nova Attire owner: ${displayPhone}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call now',
          onPress: () => {
            Linking.openURL(`tel:${ownerPhone}`).catch(() => {
              Alert.alert(
                'Unable to open phone',
                'Your device could not open the phone dialer.',
              );
            });
          },
        },
      ],
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Authentication is disabled in this development phase. Return to Home instead?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Return Home',
          onPress: () => router.replace('/home'),
        },
      ],
    );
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

          <Text style={styles.profileName}>Nova Customer</Text>
          <Text style={styles.profileEmail}>customer@novaattire.com</Text>
          <Text style={styles.profilePhone}>+91 98765 43210</Text>

          <Pressable
            onPress={handleEditProfile}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            style={({ pressed }) => [
              styles.editButton,
              pressed ? styles.editButtonPressed : null,
            ]}
          >
            <Ionicons name="create-outline" size={15} color={colors.primary} />
            <Text style={styles.editButtonText}>Edit profile</Text>
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.statsRow}>
            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel="Open my bookings"
              style={({ pressed }) => [
                styles.statCard,
                pressed ? styles.statCardPressed : null,
              ]}
            >
              <Text style={styles.statValue}>{bookingCount}</Text>
              <Text style={styles.statLabel}>My bookings</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel="Open my orders"
              style={({ pressed }) => [
                styles.statCard,
                pressed ? styles.statCardPressed : null,
              ]}
            >
              <Text style={styles.statValue}>{orderCount}</Text>
              <Text style={styles.statLabel}>My orders</Text>
            </Pressable>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Personal information</Text>
              <Pressable
                onPress={handleEditProfile}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Edit personal information"
              >
                <Text style={styles.sectionAction}>Edit</Text>
              </Pressable>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="person-outline" size={17} color={colors.primary} />
              </View>
              <View style={styles.infoCopy}>
                <Text style={styles.infoLabel}>Full name</Text>
                <Text style={styles.infoValue}>Nova Customer</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="mail-outline" size={17} color={colors.primary} />
              </View>
              <View style={styles.infoCopy}>
                <Text style={styles.infoLabel}>Email address</Text>
                <Text style={styles.infoValue}>customer@novaattire.com</Text>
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
                <Text style={styles.infoLabel}>Contact number</Text>
                <Text style={styles.infoValue}>+91 98765 43210</Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Saved addresses</Text>
              <Pressable
                onPress={handleAddAddress}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Add address"
              >
                <Text style={styles.sectionAction}>Add new</Text>
              </Pressable>
            </View>

            {SAVED_ADDRESSES.map((savedAddress) => (
              <View key={savedAddress.id} style={styles.addressItem}>
                <View style={styles.addressIcon}>
                  <Ionicons
                    name={savedAddress.id === 'home' ? 'home-outline' : 'business-outline'}
                    size={18}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.addressCopy}>
                  <View style={styles.addressLabelRow}>
                    <Text style={styles.addressLabel}>{savedAddress.label}</Text>
                    {savedAddress.isDefault ? (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>Default</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.addressValue}>{savedAddress.address}</Text>
                  <Text style={styles.addressLandmark}>
                    {savedAddress.landmark}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Account</Text>

            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel="Open my orders"
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : null,
              ]}
            >
              <View style={styles.menuIcon}>
                <Ionicons name="bag-outline" size={18} color={colors.primary} />
              </View>
              <View style={styles.menuCopy}>
                <Text style={styles.menuTitle}>My Orders</Text>
                <Text style={styles.menuSubtitle}>
                  View ready-made purchases and delivery status
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel="Open my bookings"
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : null,
              ]}
            >
              <View style={styles.menuIcon}>
                <Ionicons name="calendar-outline" size={18} color={colors.primary} />
              </View>
              <View style={styles.menuCopy}>
                <Text style={styles.menuTitle}>My Bookings</Text>
                <Text style={styles.menuSubtitle}>
                  Pickups, tailoring and catalog visits
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => router.push('/bookings')}
              accessibilityRole="button"
              accessibilityLabel="Open order tracking"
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
                <Text style={styles.menuTitle}>Order Tracking</Text>
                <Text style={styles.menuSubtitle}>
                  Follow booking and order status timelines
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={handleHelp}
              accessibilityRole="button"
              accessibilityLabel="Open help and support"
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
                <Text style={styles.menuTitle}>Help & Support</Text>
                <Text style={styles.menuSubtitle}>
                  Get help with orders, pickups and tailoring
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>
          </View>

          <View style={styles.serviceCard}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.gold} />
            <Text style={styles.serviceText}>
              Nova Attire serves Kumbakonam and surrounding areas within 20 km.
            </Text>
          </View>

          <Pressable
            onPress={handleLogout}
            accessibilityRole="button"
            accessibilityLabel="Logout"
            style={({ pressed }) => [
              styles.logoutButton,
              pressed ? styles.logoutButtonPressed : null,
            ]}
          >
            <Ionicons name="log-out-outline" size={19} color={colors.error} />
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingBottom: 34,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 28,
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
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  profileEmail: {
    marginTop: 5,
    color: '#C6D4D8',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
  },
  profilePhone: {
    marginTop: 3,
    color: '#C6D4D8',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 15,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.goldLight,
  },
  editButtonPressed: {
    opacity: 0.8,
  },
  editButtonText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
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
    borderColor: '#ECE5D8',
  },
  statCardPressed: {
    backgroundColor: '#FCFBF8',
  },
  statValue: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  statLabel: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  sectionCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  sectionAction: {
    color: '#9A721F',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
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
    backgroundColor: '#EEF3F4',
  },
  infoCopy: {
    flex: 1,
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  infoValue: {
    marginTop: 3,
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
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
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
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
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  addressValue: {
    marginTop: 5,
    color: colors.text,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
  addressLandmark: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 12,
    paddingVertical: 5,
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
    backgroundColor: '#EEF3F4',
  },
  menuCopy: {
    flex: 1,
  },
  menuTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  menuSubtitle: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 14,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#EEF3F4',
  },
  serviceText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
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
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
});
