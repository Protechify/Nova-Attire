import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import { getShowcaseItem } from '../../data/showcaseData';
import AppButton from '../ui/AppButton';
import ThreadRule from '../ui/ThreadRule';

function unwrap(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default function ShowcaseDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = unwrap(params.id);
  const item = getShowcaseItem(id);
  const t = useT();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/services/women-tailoring');
    }
  };

  const handleBook = () => {
    router.push({
      pathname: '/services/fabric-choice',
      params: { category: item ? item.fabricCategory : 'Blouse' },
    });
  };

  if (!item) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.missing}>
          <Text style={styles.missingText}>{t('showcase.title')}</Text>
          <AppButton label={t('showcase.back')} onPress={handleBack} />
        </View>
      </SafeAreaView>
    );
  }

  const name = t(item.nameKey);
  const category = t(item.categoryKey);
  const badge = item.badgeKey ? t(item.badgeKey) : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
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
          <Text style={styles.headerTitle}>{t('showcase.title')}</Text>
          <ThreadRule style={styles.headerRule} tickCount={28} />
        </View>

        <View style={styles.content}>
          <View style={styles.imageFrame}>
            <Image
              source={item.image}
              style={styles.image}
              resizeMode="cover"
              accessibilityLabel={name}
            />
            {badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.category}>{category}</Text>
          <Text style={styles.name}>{name}</Text>

          <ThreadRule style={styles.rule} tickCount={22} />

          <View style={styles.priceRow}>
            <Text style={styles.price}>{item.price}</Text>
          </View>

          {item.noteKey ? (
            <Text style={styles.note}>{t(item.noteKey)}</Text>
          ) : (
            <Text style={styles.note}>{t('showcase.rateNote')}</Text>
          )}

          <AppButton
            label={t('showcase.book')}
            icon="calendar-outline"
            onPress={handleBook}
            style={styles.cta}
          />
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
    backgroundColor: colors.primaryDeep,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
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
    opacity: 0.75,
  },
  headerTitle: {
    marginTop: 18,
    color: colors.surface,
    fontSize: typeScale.heading,
    fontFamily: fonts.display,
  },
  headerRule: {
    marginTop: 12,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
  },
  imageFrame: {
    width: '100%',
    height: 380,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  badgeText: {
    color: colors.primaryDeep,
    fontSize: typeScale.small,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
  category: {
    marginTop: 20,
    color: colors.textMuted,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
  },
  name: {
    marginTop: 6,
    color: colors.text,
    fontSize: typeScale.title,
    fontFamily: fonts.display,
  },
  rule: {
    marginTop: 14,
    width: 200,
  },
  priceRow: {
    marginTop: 18,
  },
  price: {
    color: colors.primary,
    fontSize: 40,
    fontFamily: fonts.display,
  },
  priceRequest: {
    color: colors.textMuted,
    fontSize: typeScale.heading,
    fontFamily: fonts.display,
  },
  note: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
  },
  cta: {
    marginTop: 28,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    paddingHorizontal: 30,
    backgroundColor: colors.background,
  },
  missingText: {
    color: colors.text,
    fontSize: typeScale.subheading,
    fontFamily: fonts.uiBold,
    fontWeight: '700',
  },
});
