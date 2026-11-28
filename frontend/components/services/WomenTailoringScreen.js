import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import SectionTitle from '../ui/SectionTitle';
import SwatchCard from '../ui/SwatchCard';
import ThreadRule from '../ui/ThreadRule';

const WOMEN_TAILORING_CATEGORIES = [
  {
    key: 'chudidhar',
    titleKey: 'womenTailoring.chudidhar',
    descriptionKey: 'womenTailoring.chudidharDesc',
    image: require('../../assets/images/kurti-printed.jpg'),
    from: '₹300',
  },
  {
    key: 'blouse',
    titleKey: 'womenTailoring.blouse',
    descriptionKey: 'womenTailoring.blouseDesc',
    image: require('../../assets/images/blouse-embroidered.jpg'),
    from: '₹150',
  },
  {
    key: 'shirt-for-girls',
    titleKey: 'womenTailoring.shirt',
    descriptionKey: 'womenTailoring.shirtDesc',
    image: require('../../assets/images/shirt-white.jpg'),
    from: '₹250',
  },
  {
    key: 'pant-for-girls',
    titleKey: 'womenTailoring.pant',
    descriptionKey: 'womenTailoring.pantDesc',
    image: require('../../assets/images/fabric-rolls.jpg'),
    from: '₹300',
  },
  {
    key: 'salwar',
    titleKey: 'womenTailoring.salwar',
    descriptionKey: 'womenTailoring.salwarDesc',
    image: require('../../assets/images/blouse-design.jpg'),
    from: '₹400',
  },
  {
    key: 'kurti',
    titleKey: 'womenTailoring.kurti',
    descriptionKey: 'womenTailoring.kurtiDesc',
    image: require('../../assets/images/kurti-maroon.jpg'),
    from: '₹350',
  },
];

export default function WomenTailoringScreen() {
  const router = useRouter();
  const t = useT();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/services/women');
    }
  };

  const handleCategoryPress = (category) => {
    router.push({
      pathname: '/services/tailoring-catalog',
      params: { category: category.key },
    });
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
          </View>

          <Text style={styles.headerTitle}>{t('womenTailoring.title')}</Text>
          <Text style={styles.headerSubtitle}>
            {t('womenTailoring.subtitle')}
          </Text>
          <ThreadRule style={styles.headerRule} tickCount={30} />
        </View>

        <View style={styles.content}>
          <View style={styles.infoBanner}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.infoBannerText}>
              {t('womenTailoring.info')}
            </Text>
          </View>

          <SectionTitle
            titleKey="womenTailoring.section"
            style={styles.sectionTitle}
          />

          <View style={styles.categoryGrid}>
            {WOMEN_TAILORING_CATEGORIES.map((category) => (
              <SwatchCard
                key={category.key}
                image={category.image}
                eyebrow={t(category.descriptionKey)}
                title={t(category.titleKey)}
                ctaLabel={t('common.select')}
                onPress={() => handleCategoryPress(category)}
                a11yLabel={t(category.titleKey)}
              />
            ))}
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
    backgroundColor: colors.primaryDeep,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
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
    opacity: 0.75,
  },
  headerTitle: {
    marginTop: 24,
    color: colors.surface,
    fontSize: typeScale.title,
    fontFamily: fonts.display,
  },
  headerSubtitle: {
    maxWidth: 340,
    marginTop: 8,
    color: colors.goldLight,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
    lineHeight: 20,
  },
  headerRule: {
    marginTop: 14,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    padding: 13,
    borderRadius: 15,
    backgroundColor: colors.tileTint,
  },
  infoBannerText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
    lineHeight: 18,
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 13,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
