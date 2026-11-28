import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts } from '../../constants/typography';
import { shopFilters } from '../../data/shopData';
import { getCatalogueProducts } from '../../data/catalogue';
import { getCartCount, useCartStore } from '../../store/cartStore';
import SwatchCard from '../ui/SwatchCard';

const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '_');

export default function ShopScreen() {
  const router = useRouter();
  const t = useT();
  const params = useLocalSearchParams();
  const audienceParam = Array.isArray(params.audience) ? params.audience[0] : params.audience;
  const audience = audienceParam === 'Men' ? 'Men' : 'Women';
  const filters = audience === 'Men' ? ['All', 'Shirts', 'Pants'] : shopFilters;
  const filterParam = Array.isArray(params.filter)
    ? params.filter[0]
    : params.filter;
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState(
    filterParam && filters.includes(filterParam) ? filterParam : 'All',
  );
  const cartItems = useCartStore((state) => state.items);
  const cartCount = getCartCount(cartItems);

  useEffect(() => {
    setActiveFilter(filterParam && (audience === 'Men' ? ['All', 'Shirts', 'Pants'] : shopFilters).includes(filterParam) ? filterParam : 'All');
  }, [filterParam, audience]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return getCatalogueProducts(audience).filter((product) => {
      const matchesFilter =
        (activeFilter === 'All' || product.group === activeFilter);
      const matchesQuery =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery);

      return matchesFilter && matchesQuery;
    });
  }, [activeFilter, query, audience]);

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
            <Text style={styles.headerTitle}>{t(audience === 'Men' ? 'shop.menTitle' : 'shop.headerTitle')}</Text>
            <Text style={styles.headerSubtitle}>
              {t(audience === 'Men' ? 'shop.menSubtitle' : 'shop.headerSubtitle')}
            </Text>
          </View>

          <Pressable
            onPress={handleCart}
            accessibilityRole="button"
            accessibilityLabel={t('home.openCart')}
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
              placeholder={t('shop.search')}
              placeholderTextColor="#9AA5AA"
              style={styles.searchInput}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel={t('shop.search')}
            />
            {query ? (
              <Pressable
                onPress={() => setQuery('')}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={t('shop.clear')}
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
            {filters.map((filter) => (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                accessibilityRole="button"
                accessibilityLabel={t('shop.filterBy', {
                  filter: t(`shop.filter.${slug(filter)}`),
                })}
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
                  {t(`shop.filter.${slug(filter)}`)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1
                ? t('shop.product')
                : t('shop.products')}
            </Text>
            <Pressable
              onPress={() =>
                Alert.alert('NOVA attire', t('shop.sortSoon'))
              }
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('shop.sort')}
            >
              <View style={styles.sortAction}>
                <Ionicons name="swap-vertical-outline" size={15} color={colors.primary} />
                <Text style={styles.sortText}>{t('shop.sort')}</Text>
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
              <Text style={styles.emptyTitle}>{t(audience === 'Women' ? 'shop.collectionEmpty' : 'shop.empty')}</Text>
              <Text style={styles.emptyDescription}>
                {t(audience === 'Women' ? 'shop.collectionEmptyHint' : 'shop.emptyHint')}
              </Text>
            </View>
          ) : (
            <View style={styles.productGrid}>
              {filteredProducts.map((product) => (
                <SwatchCard
                  key={product.id}
                  image={product.image}
                  eyebrow={t(`product.category.${slug(product.category)}`)}
                  title={t(`product.name.${slug(product.name)}`)}
                  price={product.price}
                  oldPrice={product.oldPrice}
                  discount={
                    product.discountPct
                      ? t('card.off', { n: product.discountPct })
                      : undefined
                  }
                  stockLine={
                    product.stock === 'In stock'
                      ? undefined
                      : t(
                          product.stock === 'Low stock'
                            ? 'shop.lowStock'
                            : 'shop.madeToOrder',
                        )
                  }
                  badge={t(`product.badge.${slug(product.badge)}`)}
                  ctaLabel={t('card.view')}
                  a11yLabel={t('home.openProduct', {
                    name: t(`product.name.${slug(product.name)}`),
                  })}
                  onPress={() => router.push(`/product/${product.id}`)}
                />
              ))}
            </View>
          )}

          <View style={styles.deliveryNote}>
            <Ionicons name="location-outline" size={18} color={colors.gold} />
            <Text style={styles.deliveryNoteText}>
              {t('shop.deliveryNote')}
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
    backgroundColor: colors.primaryDeep,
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
    backgroundColor: colors.primaryDeep,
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
    fontFamily: fonts.display,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    marginTop: 5,
    color: colors.goldLight,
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
    borderColor: colors.border,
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
    borderColor: colors.border,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: 42,
    paddingHorizontal: 24,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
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
