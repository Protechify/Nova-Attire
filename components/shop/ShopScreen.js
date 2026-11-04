import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { shopFilters, shopProducts } from '../../data/shopData';
import { getCartCount, useCartStore } from '../../store/cartStore';

export default function ShopScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const filterParam = Array.isArray(params.filter)
    ? params.filter[0]
    : params.filter;
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState(
    filterParam && shopFilters.includes(filterParam) ? filterParam : 'All',
  );
  const cartItems = useCartStore((state) => state.items);
  const cartCount = getCartCount(cartItems);

  useEffect(() => {
    if (filterParam && shopFilters.includes(filterParam)) {
      setActiveFilter(filterParam);
    }
  }, [filterParam]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return shopProducts.filter((product) => {
      const matchesWomen = product.audience === 'Women';
      const matchesFilter =
        matchesWomen &&
        (activeFilter === 'All' || product.group === activeFilter);
      const matchesQuery =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery);

      return matchesFilter && matchesQuery;
    });
  }, [activeFilter, query]);

  const handleCart = () => {
    router.push('/cart');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.headerTitle}>Women’s Ready-Made</Text>
            <Text style={styles.headerSubtitle}>
              Shop kurti, saree, blouse and dresses
            </Text>
          </View>

          <Pressable
            onPress={handleCart}
            accessibilityRole="button"
            accessibilityLabel="Open shopping cart"
            style={({ pressed }) => [
              styles.cartButton,
              pressed ? styles.cartButtonPressed : null,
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
        </View>

        <View style={styles.content}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={19} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search kurti, saree, blouse..."
              placeholderTextColor="#9AA5AA"
              style={styles.searchInput}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel="Search products"
            />
            {query ? (
              <Pressable
                onPress={() => setQuery('')}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <Ionicons
                  name="close-circle"
                  size={19}
                  color={colors.textMuted}
                />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterList}
          >
            {shopFilters.map((filter) => (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                accessibilityRole="button"
                accessibilityLabel={`Filter by ${filter}`}
                style={({ pressed }) => [
                  styles.filterChip,
                  activeFilter === filter ? styles.filterChipActive : null,
                  pressed ? styles.filterChipPressed : null,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    activeFilter === filter ? styles.filterChipTextActive : null,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </Text>
            <Pressable
              onPress={() =>
                Alert.alert('Nova Attire', 'Sorting options will be added later.')
              }
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Sort products"
            >
              <View style={styles.sortAction}>
                <Ionicons name="swap-vertical-outline" size={15} color={colors.primary} />
                <Text style={styles.sortText}>Sort</Text>
              </View>
            </Pressable>
          </View>

          {filteredProducts.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="search-outline"
                size={34}
                color={colors.textMuted}
              />
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptyDescription}>
                Try a different search term or category.
              </Text>
            </View>
          ) : (
            <View style={styles.productGrid}>
              {filteredProducts.map((product) => (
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
                  <View style={styles.productImageWrap}>
                    <Image
                      source={product.image}
                      style={styles.productImage}
                      resizeMode="cover"
                      accessibilityLabel={product.name}
                    />
                    <View style={styles.productBadge}>
                      <Text style={styles.productBadgeText}>{product.badge}</Text>
                    </View>
                    <View style={styles.stockPill}>
                      <Text style={styles.stockPillText}>{product.stock}</Text>
                    </View>
                  </View>

                  <View style={styles.productInfo}>
                    <Text style={styles.productCategory}>{product.category}</Text>
                    <Text style={styles.productName} numberOfLines={2}>
                      {product.name}
                    </Text>

                    <View style={styles.productMetaRow}>
                      <Text style={styles.productPrice}>{product.price}</Text>
                      <View style={styles.ratingRow}>
                        <Ionicons name="star" size={13} color={colors.gold} />
                        <Text style={styles.ratingText}>{product.rating}</Text>
                      </View>
                    </View>
                    <Text style={styles.reviewText}>
                      {product.reviews} reviews
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          <View style={styles.deliveryNote}>
            <Ionicons name="location-outline" size={18} color={colors.gold} />
            <Text style={styles.deliveryNoteText}>
              Delivery available in Kumbakonam and surrounding areas within 20
              km.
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerCopy: {
    flex: 1,
  },
  headerTitle: {
    color: colors.surface,
    fontSize: 27,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    marginTop: 5,
    color: '#C6D4D8',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
  },
  cartButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.primaryMuted,
  },
  cartButtonPressed: {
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
  content: {
    paddingHorizontal: 17,
    paddingTop: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    height: 48,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
  },
  filterList: {
    gap: 8,
    paddingTop: 15,
    paddingBottom: 2,
    paddingRight: 4,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 13,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipPressed: {
    opacity: 0.8,
  },
  filterChipText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  filterChipTextActive: {
    color: colors.goldLight,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 13,
  },
  resultsTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  sortAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sortText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48.5%',
    marginBottom: 14,
    padding: 9,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  productCardPressed: {
    opacity: 0.84,
  },
  productImageWrap: {
    position: 'relative',
    height: 174,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#E7ECEC',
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
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  productBadgeText: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  stockPill: {
    position: 'absolute',
    right: 7,
    bottom: 7,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 9,
    backgroundColor: 'rgba(22, 49, 61, 0.84)',
  },
  stockPillText: {
    color: colors.goldLight,
    fontSize: 9,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  productInfo: {
    paddingTop: 10,
    paddingHorizontal: 2,
    paddingBottom: 3,
  },
  productCategory: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  productName: {
    marginTop: 5,
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    lineHeight: 17,
  },
  productMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  productPrice: {
    color: '#9A721F',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  reviewText: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 42,
    paddingHorizontal: 24,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  emptyTitle: {
    marginTop: 12,
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  emptyDescription: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    textAlign: 'center',
  },
  deliveryNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 4,
  },
  deliveryNoteText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
});
