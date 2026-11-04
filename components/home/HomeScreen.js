import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { popularCategories, recentBookings } from '../../data/homeData';
import { shopProducts } from '../../data/shopData';
import { getCartCount, useCartStore } from '../../store/cartStore';
import { useLocationStore } from '../../store/locationStore';

const SERVICE_CATEGORIES = [
  {
    key: 'men',
    title: 'Men',
    subtitle: 'Shirts, pants and tailoring',
    tone: '#DDE9EC',
    image:
      require('../../assets/images/shirt-men-linen.jpg'),
  },
  {
    key: 'women',
    title: 'Women',
    subtitle: 'Ready-made and tailoring',
    tone: '#E8DCE8',
    image:
      require('../../assets/images/kurti-printed.jpg'),
  },
];

const FEATURED_PRODUCT_IDS = ['product-4', 'product-6', 'product-8'];

const featuredProducts = FEATURED_PRODUCT_IDS.map((id) =>
  shopProducts.find((product) => product.id === id),
).filter(Boolean);

export default function HomeScreen() {
  const router = useRouter();
  const cartItems = useCartStore((state) => state.items);
  const cartCount = getCartCount(cartItems);
  const selectedLocation = useLocationStore((state) => state.location);

  const displayLocation = selectedLocation?.address
    ? selectedLocation.address.split(',').slice(0, 2).join(',').trim()
    : 'Kumbakonam';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.brandRow}>
              <Image
                source={require('../../assets/images/nova-attire-monogram.png')}
                style={styles.brandLogo}
                resizeMode="contain"
                accessibilityLabel="Nova Attire logo"
              />
              <View style={styles.brandCopy}>
                <Text style={styles.brandName}>
                  Nova <Text style={styles.brandNameAccent}>Attire</Text>
                </Text>
                <Text style={styles.brandTagline}>Style for Every You</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={() => router.push('/cart')}
                accessibilityRole="button"
                accessibilityLabel="Open shopping cart"
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed ? styles.iconButtonPressed : null,
                ]}
              >
                <Ionicons
                  name="bag-handle-outline"
                  size={21}
                  color={colors.goldLight}
                />
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cartCount}</Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => router.push('/profile')}
                accessibilityRole="button"
                accessibilityLabel="Open profile"
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed ? styles.iconButtonPressed : null,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={21}
                  color={colors.goldLight}
                />
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={() => router.push('/location/pick')}
            accessibilityRole="button"
            accessibilityLabel="Change delivery location"
            style={({ pressed }) => [
              styles.locationButton,
              pressed ? styles.locationButtonPressed : null,
            ]}
          >
            <View style={styles.locationIcon}>
              <Ionicons name="location" size={17} color={colors.goldLight} />
            </View>
            <View style={styles.locationCopy}>
              <Text style={styles.locationLabel}>Delivering to</Text>
              <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                style={styles.locationValue}
              >
                {displayLocation}
              </Text>
            </View>
            <Ionicons
              name="chevron-down"
              size={18}
              color={colors.goldLight}
            />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.areaBadge}>
            <Ionicons name="shield-checkmark-outline" size={15} color={colors.primary} />
            <Text style={styles.areaBadgeText}>
              Kumbakonam service area · within 20 km
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/shop')}
            accessibilityRole="button"
            accessibilityLabel="Explore Nova Attire services"
            style={({ pressed }) => [
              styles.promoBanner,
              pressed ? styles.promoBannerPressed : null,
            ]}
          >
            <View style={styles.promoCopy}>
              <Text style={styles.promoEyebrow}>NOVA ATTIRE</Text>
              <Text style={styles.promoTitle}>Style made simple</Text>
              <Text style={styles.promoDescription}>
                Book a pickup, request tailoring or shop ready-made styles.
              </Text>
            </View>
            <View style={styles.promoAction}>
              <Text style={styles.promoActionText}>Explore</Text>
              <Ionicons name="arrow-forward" size={17} color={colors.primary} />
            </View>
          </Pressable>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shop by category</Text>
          </View>

          <View style={styles.categoryRow}>
            {SERVICE_CATEGORIES.map((category) => (
              <Pressable
                key={category.key}
                onPress={() =>
                  category.key === 'men'
                    ? router.push('/services/men')
                    : router.push('/services/women')
                }
                accessibilityRole="button"
                accessibilityLabel={`Open ${category.title} category`}
                style={({ pressed }) => [
                  styles.categoryCard,
                  { backgroundColor: category.tone },
                  pressed ? styles.categoryCardPressed : null,
                ]}
              >
                <View style={styles.categoryImageWrap}>
                  <Image
                    source={category.image}
                    style={styles.categoryImage}
                    resizeMode="cover"
                    accessibilityLabel={`${category.title} clothing`}
                  />
                </View>
                <Text style={styles.categoryTitle}>{category.title}</Text>
                <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
                <View style={styles.categoryLink}>
                  <Text style={styles.categoryLinkText}>Explore</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.primary} />
                </View>
              </Pressable>
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured for you</Text>
            <Pressable
              onPress={() => router.push('/shop')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="See all featured products"
            >
              <Text style={styles.sectionAction}>See all</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {featuredProducts.map((product) => (
              <Pressable
                key={product.id}
                onPress={() => router.push(`/product/${product.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${product.name}`}
                style={({ pressed }) => [
                  styles.productCard,
                  pressed ? styles.productCardPressed : null,
                ]}
              >
                <View style={styles.productVisual}>
                  <Image
                    source={product.image}
                    style={styles.productImage}
                    resizeMode="cover"
                    accessibilityLabel={product.name}
                  />
                  <View style={styles.productBadge}>
                    <Text style={styles.productBadgeText}>{product.badge}</Text>
                  </View>
                </View>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productCategory}>{product.category}</Text>
                <Text style={styles.productPrice}>{product.price}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popular categories</Text>
          </View>

          <View style={styles.popularRow}>
            {popularCategories.map((category) => (
              <Pressable
                key={category.id}
                onPress={() =>
                  router.push({
                    pathname: '/shop',
                    params: { filter: category.id },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`Open ${category.label} category`}
                style={({ pressed }) => [
                  styles.popularChip,
                  pressed ? styles.popularChipPressed : null,
                ]}
              >
                <Ionicons
                  name={category.icon}
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.popularChipText}>{category.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent bookings</Text>
            <Pressable
              onPress={() => router.push('/bookings')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="See all bookings"
            >
              <Text style={styles.sectionAction}>See all</Text>
            </Pressable>
          </View>

          <View style={styles.bookingList}>
            {recentBookings.map((booking) => (
              <Pressable
                key={booking.id}
                onPress={() => router.push('/bookings')}
                accessibilityRole="button"
                accessibilityLabel={`Open booking ${booking.id}`}
                style={({ pressed }) => [
                  styles.bookingRow,
                  pressed ? styles.bookingRowPressed : null,
                ]}
              >
                <View
                  style={[styles.bookingIcon, { backgroundColor: booking.tone }]}
                >
                  <Ionicons
                    name={booking.icon}
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.bookingCopy}>
                  <Text style={styles.bookingService}>{booking.service}</Text>
                  <Text style={styles.bookingMeta}>
                    {booking.id} · {booking.date}
                  </Text>
                  <View style={styles.statusRow}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>{booking.status}</Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.textMuted}
                />
              </Pressable>
            ))}
          </View>

          <View style={styles.serviceFooter}>
            <Ionicons name="location-outline" size={18} color={colors.gold} />
            <Text style={styles.serviceFooterText}>
              Serving Kumbakonam and surrounding areas within 20 km.
            </Text>
          </View>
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
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  brandCopy: {
    flexShrink: 1,
  },
  brandLogo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
  },
  brandName: {
    color: colors.surface,
    fontFamily: 'Outfit_700Bold',
    fontSize: 22,
    letterSpacing: -0.3,
  },
  brandNameAccent: {
    color: colors.gold,
    fontFamily: 'Outfit_700Bold',
  },
  brandTagline: {
    marginTop: 3,
    color: colors.goldLight,
    fontFamily: 'Outfit_400Regular',
    fontSize: 14,
  },
  headerActions: {
    width: 93,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 9,
  },
  iconButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.primaryMuted,
  },
  iconButtonPressed: {
    backgroundColor: '#2E5B6B',
  },
  cartBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.gold,
  },
  cartBadgeText: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 17,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.primaryMuted,
  },
  locationButtonPressed: {
    backgroundColor: '#2E5B6B',
  },
  locationIcon: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(212, 163, 61, 0.16)',
  },
  locationCopy: {
    flex: 1,
  },
  locationLabel: {
    color: '#B8C8CD',
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  locationValue: {
    marginTop: 2,
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  areaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#EEF3F4',
  },
  areaBadgeText: {
    color: colors.primaryMuted,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  promoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    marginTop: 17,
    padding: 17,
    borderRadius: 20,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: '#2C5361',
  },
  promoBannerPressed: {
    backgroundColor: colors.primaryMuted,
  },
  promoCopy: {
    flex: 1,
  },
  promoEyebrow: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 1.2,
  },
  promoTitle: {
    marginTop: 6,
    color: colors.surface,
    fontSize: 21,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.4,
  },
  promoDescription: {
    marginTop: 6,
    color: '#D4E0E3',
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
  promoAction: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 13,
    backgroundColor: colors.goldLight,
  },
  promoActionText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 25,
    marginBottom: 13,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.3,
  },
  sectionAction: {
    color: '#9A721F',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryCard: {
    flex: 1,
    minHeight: 205,
    padding: 10,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(22, 49, 61, 0.06)',
  },
  categoryCardPressed: {
    opacity: 0.82,
  },
  categoryImageWrap: {
    width: '100%',
    height: 88,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryTitle: {
    marginTop: 11,
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  categorySubtitle: {
    marginTop: 5,
    color: colors.primaryMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
  categoryLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },
  categoryLinkText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  horizontalList: {
    paddingRight: 4,
    gap: 12,
  },
  productCard: {
    width: 154,
    padding: 10,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  productCardPressed: {
    opacity: 0.84,
  },
  productVisual: {
    height: 112,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#EEF3F4',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.86)',
  },
  productBadgeText: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  productName: {
    marginTop: 10,
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  productCategory: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
  },
  productPrice: {
    marginTop: 7,
    color: '#9A721F',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  popularRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  popularChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 13,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  popularChipPressed: {
    backgroundColor: '#FCF6E7',
  },
  popularChipText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  bookingList: {
    gap: 10,
  },
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  bookingRowPressed: {
    backgroundColor: '#FCFBF8',
  },
  bookingIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
  },
  bookingCopy: {
    flex: 1,
  },
  bookingService: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  bookingMeta: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  statusText: {
    color: colors.primaryMuted,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  serviceFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    paddingHorizontal: 4,
  },
  serviceFooterText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
});
