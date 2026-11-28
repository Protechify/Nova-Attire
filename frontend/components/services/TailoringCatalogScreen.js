import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import { getCatalogueDesigns } from '../../data/catalogue';
import CustomDesignCard from '../ui/CustomDesignCard';
import SectionTitle from '../ui/SectionTitle';
import SwatchCard from '../ui/SwatchCard';
import ThreadRule from '../ui/ThreadRule';

const CATEGORY_CONFIG = {
  blouse: {
    keys: ['showcase.blouse'],
    titleKey: 'catalog.title',
    fabricName: 'Blouse',
  },
  chudidhar: {
    keys: ['showcase.chudidhar', 'showcase.gown'],
    nameKey: 'womenTailoring.chudidhar',
    fabricName: 'Chudidhar',
  },
  'shirt-for-girls': {
    keys: ['showcase.shirt'],
    nameKey: 'womenTailoring.shirt',
    fabricName: 'Shirt for girls',
  },
  'pant-for-girls': {
    keys: ['showcase.pant'],
    nameKey: 'womenTailoring.pant',
    fabricName: 'Pant for girls',
  },
  salwar: {
    keys: ['showcase.salwar'],
    nameKey: 'womenTailoring.salwar',
    fabricName: 'Salwar',
  },
  kurti: {
    keys: ['showcase.kurti'],
    nameKey: 'womenTailoring.kurti',
    fabricName: 'Kurti',
  },
};

function unwrap(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default function TailoringCatalogScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const category = unwrap(params.category) || 'blouse';
  const t = useT();

  const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.blouse;
  const headerTitle = config.titleKey
    ? t(config.titleKey)
    : t('catalog.genericTitle', { name: t(config.nameKey) });
  // Owner-managed collections start empty; custom requests remain available.
  const items = getCatalogueDesigns(category);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/services/women-tailoring');
    }
  };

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

          <Text style={styles.headerTitle}>{headerTitle}</Text>
          <ThreadRule style={styles.headerRule} tickCount={30} />
        </View>

        <View style={styles.content}>
          <CustomDesignCard
            category={config.fabricName}
            onPress={() =>
              router.push({
                pathname: '/services/custom-design',
                params: { category: config.fabricName },
              })
            }
          />
          <SectionTitle
            titleKey="catalog.designs"
            style={styles.sectionTitle}
          />

          {items.length === 0 ? <Text style={styles.note}>{t('custom.emptyDesigns')}</Text> : null}
          <View style={styles.grid}>
            {items.map((item) => (
              <SwatchCard
                key={item.id}
                image={item.image}
                eyebrow={t(item.categoryKey)}
                title={t(item.nameKey)}
                price={item.price}
                ctaLabel={t('card.book')}
                onPress={() => router.push(`/showcase/${item.id}`)}
                a11yLabel={t(item.nameKey)}
              />
            ))}
          </View>

          <Text style={styles.note}>{t('catalog.note')}</Text>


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
    fontSize: typeScale.title,
    fontFamily: fonts.display,
  },
  headerRule: {
    marginTop: 14,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  sectionTitle: {
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  note: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: typeScale.caption,
    fontFamily: fonts.ui,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
