import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import { shopProducts } from '../../data/shopData';
import { getCartCount, useCartStore } from '../../store/cartStore';
import AddedToCartModal from '../ui/AddedToCartModal';

const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '_');

const stockKeys = {
  'In stock': 'shop.inStock',
  'Low stock': 'shop.lowStock',
  'Made to order': 'shop.madeToOrder',
};

export default function ProductDetailsScreen() {
  const router = useRouter();
  const t = useT();
  const params = useLocalSearchParams();
  const productId = Array.isArray(params.id) ? params.id[0] : params.id;
  const product =
    shopProducts.find((item) => item.id === productId) || shopProducts[0];
  const cartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const cartCount = getCartCount(cartItems);

  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartDialogOpen, setCartDialogOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/shop');
    }
  };

  const handleAddToCart = () => {
    addItem(product, selectedSize, selectedColor, 1);
    setAdded(true);
    setCartDialogOpen(true);
  };

  const handleGoToCart = () => {
    setCartDialogOpen(false);
    router.push('/cart');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Pressable
              onPress={handleBack}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
              style={({ pressed }) => [
                styles.backButton,
                pressed ? styles.backButtonPressed : null,
              ]}
            >
              <Ionicons name="arrow-back" size={21} color={colors.goldLight} />
            </Pressable>

            <Text style={styles.headerTitle}>{t('product.title')}</Text>

            <Pressable
              onPress={() => router.push('/cart')}
              accessibilityRole="button"
              accessibilityLabel={t('home.openCart')}
              style={({ pressed }) => [
                styles.backButton,
                pressed ? styles.backButtonPressed : null,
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
        </View>

        <View style={styles.content}>
          <View style={styles.imageCard}>
              <Image
                source={product.image}
                style={styles.productImage}
              resizeMode="cover"
              accessibilityLabel={t(`product.name.${slug(product.name)}`)}
            />
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoTopRow}>
              <View style={styles.infoCopy}>
                <Text style={styles.productCategory}>
                  {t(`product.category.${slug(product.category)}`)}
                </Text>
                <Text style={styles.productName}>
                  {t(`product.name.${slug(product.name)}`)}
                </Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {t(`product.badge.${slug(product.badge)}`)}
                </Text>
              </View>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.productPrice}>{product.price}</Text>
              {product.oldPrice ? (
                <Text style={styles.oldPrice}>{product.oldPrice}</Text>
              ) : null}
            </View>

            <View style={styles.stockRow}>
              <Ionicons
                name="checkmark-circle-outline"
                size={16}
                color={colors.success}
              />
              <Text style={styles.stockText}>
                {t(stockKeys[product.stock])}
              </Text>
            </View>

            <Text style={styles.description}>
              {product.description || t('product.description')}
            </Text>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>{t('product.selectSize')}</Text>
              <Pressable
                onPress={() => setShowSizeChart((current) => !current)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('product.toggleSizeChart')}
              >
                <Text style={styles.sectionAction}>
                  {showSizeChart
                    ? t('product.hideSizeChart')
                    : t('product.viewSizeChart')}
                </Text>
              </Pressable>
            </View>

            <View style={styles.optionRow}>
              {product.sizes.map((size) => (
                <Pressable
                  key={size}
                  onPress={() => setSelectedSize(size)}
                  accessibilityRole="button"
                  accessibilityLabel={t('product.sizeOption', {
                    size: t(`product.size.${slug(size)}`),
                  })}
                  style={({ pressed }) => [
                    styles.sizeChip,
                    selectedSize === size ? styles.sizeChipActive : null,
                    pressed ? styles.optionPressed : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.sizeChipText,
                      selectedSize === size ? styles.sizeChipTextActive : null,
                    ]}
                  >
                    {t(`product.size.${slug(size)}`)}
                  </Text>
                </Pressable>
              ))}
            </View>

            {showSizeChart ? (
              <View style={styles.sizeChart}>
                <Text style={styles.sizeChartTitle}>
                  {t('product.sizeChart')}
                </Text>
                <View style={styles.sizeChartHeader}>
                  <Text style={styles.sizeChartHeadCell}>{t('shop.size')}</Text>
                  <Text style={[styles.sizeChartHeadCell, styles.sizeChartFlex]}>
                    {t('product.bustInch')}
                  </Text>
                  <Text style={[styles.sizeChartHeadCell, styles.sizeChartFlex]}>
                    {t('product.lengthInch')}
                  </Text>
                </View>
                {[
                  ['S', '34', '40'],
                  ['M', '36', '41'],
                  ['L', '38', '42'],
                  ['XL', '40', '43'],
                  ['XXL', '42', '44'],
                ].map((row) => (
                  <View key={row[0]} style={styles.sizeChartRow}>
                    <Text style={styles.sizeChartCell}>
                      {t(`product.size.${slug(row[0])}`)}
                    </Text>
                    <Text style={[styles.sizeChartCell, styles.sizeChartFlex]}>
                      {row[1]}
                    </Text>
                    <Text style={[styles.sizeChartCell, styles.sizeChartFlex]}>
                      {row[2]}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{t('product.selectColour')}</Text>
            <View style={styles.optionRow}>
              {product.colors.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => setSelectedColor(color)}
                  accessibilityRole="button"
                  accessibilityLabel={t('product.colorOption', {
                    color: t(`product.color.${slug(color)}`),
                  })}
                  style={({ pressed }) => [
                    styles.colorChip,
                    selectedColor === color ? styles.colorChipActive : null,
                    pressed ? styles.optionPressed : null,
                  ]}
                >
                  <View
                    style={[
                      styles.colorDot,
                      {
                        backgroundColor: color.toLowerCase().includes('white')
                          ? '#FFFFFF'
                          : color.toLowerCase().includes('black')
                            ? '#17252C'
                            : color.toLowerCase().includes('navy')
                              ? '#16313D'
                              : color.toLowerCase().includes('green') ||
                                  color.toLowerCase().includes('emerald')
                                ? '#3F7D5B'
                                : color.toLowerCase().includes('maroon') ||
                                    color.toLowerCase().includes('wine') ||
                                    color.toLowerCase().includes('red')
                                  ? '#7A263A'
                                  : color.toLowerCase().includes('gold')
                                    ? '#D4A33D'
                                    : color.toLowerCase().includes('blue')
                                      ? '#547A9B'
                                      : '#C9B89A',
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.colorChipText,
                      selectedColor === color ? styles.colorChipTextActive : null,
                    ]}
                  >
                    {t(`product.color.${slug(color)}`)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.deliveryCard}>
            <Ionicons name="location-outline" size={19} color={colors.gold} />
            <Text style={styles.deliveryText}>
              {t('shop.deliveryNote')}
            </Text>
          </View>

          <Pressable
            onPress={handleAddToCart}
            accessibilityRole="button"
            accessibilityLabel={t('shop.addToCart')}
            style={({ pressed }) => [
              styles.addButton,
              pressed ? styles.addButtonPressed : null,
            ]}
          >
            <Ionicons
              name={added ? 'checkmark-circle' : 'bag-add-outline'}
              size={20}
              color={colors.goldLight}
            />
            <Text style={styles.addButtonText}>
              {added ? t('product.addedToCart') : t('shop.addToCart')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <AddedToCartModal
        visible={cartDialogOpen}
        productName={t(`product.name.${slug(product.name)}`)}
        onGoToCart={handleGoToCart}
        onDismiss={() => setCartDialogOpen(false)}
      />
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
    paddingBottom: 40,
  },
  header: {
    backgroundColor: colors.primaryDeep,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.primaryMuted,
  },
  backButtonPressed: {
    backgroundColor: '#2E5B6B',
  },
  headerTitle: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: fonts.display,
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
  imageCard: {
    height: 300,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  infoCard: {
    marginTop: 16,
    padding: 17,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoCopy: {
    flex: 1,
  },
  productCategory: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  productName: {
    marginTop: 5,
    color: colors.text,
    fontSize: 23,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    lineHeight: 28,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#FCF6E7',
  },
  badgeText: {
    color: '#8B681D',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  productPrice: {
    color: '#9A721F',
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  oldPrice: {
    marginLeft: 10,
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.ui,
    textDecorationLine: 'line-through',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 13,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: colors.successSurface,
  },
  stockText: {
    color: colors.success,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  description: {
    marginTop: 15,
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 20,
  },
  sectionCard: {
    marginTop: 16,
    padding: 17,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 13,
  },
  sizeChip: {
    minWidth: 44,
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  sizeChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionPressed: {
    opacity: 0.8,
  },
  sizeChipText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  sizeChipTextActive: {
    color: colors.goldLight,
  },
  sizeChart: {
    marginTop: 15,
    padding: 12,
    borderRadius: 13,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sizeChartTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  sizeChartHeader: {
    flexDirection: 'row',
    marginTop: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sizeChartHeadCell: {
    width: 56,
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  sizeChartFlex: {
    flex: 1,
    width: undefined,
  },
  sizeChartRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EBE1',
  },
  sizeChartCell: {
    width: 56,
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  colorChipActive: {
    backgroundColor: '#FCF6E7',
    borderColor: colors.primary,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.border,
  },
  colorChipText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  colorChipTextActive: {
    color: colors.text,
  },
  deliveryCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  deliveryText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
  addButton: {
    height: 54,
    marginTop: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  addButtonPressed: {
    backgroundColor: colors.primaryMuted,
  },
  addButtonText: {
    color: colors.goldLight,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
});
