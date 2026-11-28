import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import SwatchCard from '../ui/SwatchCard';
import ThreadRule from '../ui/ThreadRule';

const FABRIC_OPTIONS = [
  {
    key: 'existing',
    titleKey: 'fabric.existing',
    descriptionKey: 'fabric.existingDesc',
    actionKey: 'fabric.bookPickup',
    tone: '#E9E1D2',
    image:
      require('../../assets/images/fabric-existing.jpg'),
  },
  {
    key: 'catalog',
    titleKey: 'fabric.catalog',
    descriptionKey: 'fabric.catalogDesc',
    actionKey: 'fabric.bookCatalogVisit',
    tone: '#DDE9EC',
    image:
      require('../../assets/images/fabric-catalog.jpg'),
  },
];

export default function FabricChoiceScreen() {
  const router = useRouter();
  const t = useT();
  const params = useLocalSearchParams();
  const categoryParam = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const category = categoryParam || 'Tailoring';

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/services/women-tailoring');
    }
  };

  const handleOptionPress = (optionKey) => {
    if (optionKey === 'existing') {
      router.push({
        pathname: '/services/pickup-booking',
        params: { service: category, mode: 'existing' },
      });
    } else {
      router.push({
        pathname: '/services/pickup-booking',
        params: { service: category, mode: 'catalog' },
      });
    }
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

          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{category}</Text>
          </View>

          <Text style={styles.headerTitle}>{t('fabric.subtitle')}</Text>
          <Text style={styles.headerSubtitle}>
            {t('fabric.headerSubtitle')}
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
            <Text style={styles.infoBannerText}>{t('fabric.info')}</Text>
          </View>

          <Text style={styles.sectionTitle}>{t('fabric.chooseOne')}</Text>

          <View style={styles.optionGrid}>
            {FABRIC_OPTIONS.map((option) => (
              <SwatchCard
                key={option.key}
                image={option.image}
                eyebrow={t(option.descriptionKey)}
                title={t(option.titleKey)}
                ctaLabel={t(option.actionKey)}
                onPress={() => handleOptionPress(option.key)}
                a11yLabel={t(option.titleKey)}
              />
            ))}
          </View>

          <View style={styles.noteCard}>
            <Ionicons
              name="storefront-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.noteText}>{t('fabric.note')}</Text>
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
    backgroundColor: '#2E5B6B',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    marginTop: 22,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: colors.primaryMuted,
  },
  categoryBadgeText: {
    color: colors.goldLight,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  headerTitle: {
    marginTop: 10,
    color: colors.surface,
    fontSize: 28,
    fontFamily: fonts.display,
  },
  headerSubtitle: {
    maxWidth: 340,
    marginTop: 8,
    color: colors.goldLight,
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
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
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 13,
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.tileTint,
  },
  noteText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
});
