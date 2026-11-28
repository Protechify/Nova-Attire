import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts } from '../../constants/typography';
import { getCartCount, useCartStore } from '../../store/cartStore';

const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '_');

function parsePrice(price) {
  const numericValue = String(price).replace(/\D/g, '');
  return Number(numericValue) || 0;
}

function formatPrice(value) {
  const formattedValue = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `Rs. ${formattedValue}`;
}

export default function CartScreen() {
  const router = useRouter();
  const t = useT();
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);

  const cartCount = getCartCount(items);
  const subtotal = items.reduce(
    (total, item) => total + parsePrice(item.price) * item.quantity,
    0,
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/shop');
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      Alert.alert('NOVA attire', t('cart.empty'));
      return;
    }

    router.push('/checkout');
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.emptyHeader}>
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
          <Text style={styles.emptyHeaderTitle}>{t('cart.title')}</Text>
          <View style={styles.backButton} />
        </View>

        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="bag-handle-outline"
              size={38}
              color={colors.textMuted}
            />
          </View>
          <Text style={styles.emptyTitle}>{t('cart.empty')}</Text>
          <Text style={styles.emptyDescription}>
            {t('cart.emptyDesc')}
          </Text>
          <Pressable
            onPress={() => router.replace('/shop')}
            accessibilityRole="button"
            accessibilityLabel={t('cart.emptyCta')}
            style={({ pressed }) => [
              styles.browseButton,
              pressed ? styles.browseButtonPressed : null,
            ]}
          >
            <Text style={styles.browseButtonText}>{t('cart.emptyCta')}</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.goldLight} />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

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

            <Text style={styles.headerTitle}>{t('cart.title')}</Text>

            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{cartCount}</Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('cart.items')}</Text>
            <Pressable
              onPress={() =>
                Alert.alert(
                  'NOVA attire',
                  t('cart.clearConfirm'),
                  [
                    { text: t('common.cancel'), style: 'cancel' },
                    {
                      text: t('cart.clearAction'),
                      style: 'destructive',
                      onPress: clearCart,
                    },
                  ],
                )
              }
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('cart.clear')}
            >
              <Text style={styles.clearText}>{t('cart.clear')}</Text>
            </Pressable>
          </View>

          <View style={styles.itemList}>
            {items.map((item) => (
              <View key={item.key} style={styles.itemCard}>
                <Image
                  source={item.image}
                  style={styles.itemImage}
                  resizeMode="cover"
                  accessibilityLabel={t(`product.name.${slug(item.name)}`)}
                />

                <View style={styles.itemInfo}>
                  <View style={styles.itemTopRow}>
                    <View style={styles.itemCopy}>
                      <Text style={styles.itemCategory}>
                        {t(`product.category.${slug(item.category)}`)}
                      </Text>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {t(`product.name.${slug(item.name)}`)}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => removeItem(item.key)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={t('cart.removeItem', {
                        name: t(`product.name.${slug(item.name)}`),
                      })}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={19}
                        color={colors.error}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.variantRow}>
                    <View style={styles.variantPill}>
                      <Text style={styles.variantPillText}>
                        {t('shop.size')}: {t(`product.size.${slug(item.size)}`)}
                      </Text>
                    </View>
                    <View style={styles.variantPill}>
                      <Text style={styles.variantPillText}>
                        {t('shop.color')}: {t(`product.color.${slug(item.color)}`)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.itemBottomRow}>
                    <Text style={styles.itemPrice}>{item.price}</Text>

                    <View style={styles.quantityControl}>
                      <Pressable
                        onPress={() =>
                          updateQuantity(item.key, item.quantity - 1)
                        }
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel={t('cart.decreaseQuantity')}
                        style={({ pressed }) => [
                          styles.quantityButton,
                          pressed ? styles.quantityButtonPressed : null,
                        ]}
                      >
                        <Ionicons name="remove" size={16} color={colors.primary} />
                      </Pressable>
                      <Text style={styles.quantityValue}>{item.quantity}</Text>
                      <Pressable
                        onPress={() =>
                          updateQuantity(item.key, item.quantity + 1)
                        }
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel={t('cart.increaseQuantity')}
                        style={({ pressed }) => [
                          styles.quantityButton,
                          pressed ? styles.quantityButtonPressed : null,
                        ]}
                      >
                        <Ionicons name="add" size={16} color={colors.primary} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>{t('cart.orderSummary')}</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('cart.subtotal')}</Text>
              <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('cart.delivery')}</Text>
              <Text style={styles.summaryMuted}>{t('cart.atCheckout')}</Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t('cart.total')}</Text>
              <Text style={styles.totalValue}>{formatPrice(subtotal)}</Text>
            </View>
          </View>

          <Pressable
            onPress={handleCheckout}
            accessibilityRole="button"
            accessibilityLabel={t('cart.checkout')}
            style={({ pressed }) => [
              styles.checkoutButton,
              pressed ? styles.checkoutButtonPressed : null,
            ]}
          >
            <Text style={styles.checkoutButtonText}>{t('cart.checkout')}</Text>
            <Ionicons name="arrow-forward" size={19} color={colors.goldLight} />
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
    paddingBottom: 36,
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
  headerTitle: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: fonts.display,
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
  countBadge: {
    minWidth: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 9,
    borderRadius: 17,
    backgroundColor: colors.primaryMuted,
  },
  countBadgeText: {
    color: colors.goldLight,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  content: {
    paddingHorizontal: 17,
    paddingTop: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  clearText: {
    color: colors.error,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  itemList: {
    gap: 12,
  },
  itemCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 11,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemImage: {
    width: 92,
    height: 112,
    borderRadius: 4,
    backgroundColor: '#E7ECEC',
  },
  itemInfo: {
    flex: 1,
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemCopy: {
    flex: 1,
  },
  itemCategory: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  itemName: {
    marginTop: 4,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    lineHeight: 18,
  },
  variantRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 9,
  },
  variantPill: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  variantPillText: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 11,
  },
  itemPrice: {
    color: '#9A721F',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  quantityButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#FCF6E7',
    borderWidth: 1,
    borderColor: '#EED9A7',
  },
  quantityButtonPressed: {
    opacity: 0.75,
  },
  quantityValue: {
    minWidth: 18,
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    textAlign: 'center',
  },
  summaryCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    marginBottom: 13,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  summaryValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  summaryMuted: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE1',
  },
  totalLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  totalValue: {
    color: '#9A721F',
    fontSize: 19,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  checkoutButton: {
    height: 54,
    marginTop: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  checkoutButtonPressed: {
    backgroundColor: colors.primaryMuted,
  },
  checkoutButtonText: {
    color: colors.goldLight,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  emptyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primaryDeep,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  emptyHeaderTitle: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: fonts.display,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 70,
    backgroundColor: colors.surface,
  },
  emptyIcon: {
    width: 82,
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: {
    marginTop: 20,
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    textAlign: 'center',
  },
  emptyDescription: {
    maxWidth: 300,
    marginTop: 9,
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 20,
    textAlign: 'center',
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    marginTop: 24,
    paddingHorizontal: 24,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  browseButtonPressed: {
    backgroundColor: colors.primaryMuted,
  },
  browseButtonText: {
    color: colors.goldLight,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
});
