import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts } from '../../constants/typography';
import SwatchCard from '../ui/SwatchCard';
import ThreadRule from '../ui/ThreadRule';

const MEN_SERVICES = [
  {
    key: 'shirt',
    title: 'Shirt',
    titleKey: 'men.shirt',
    descriptionKey: 'men.shirtDesc',
    tone: '#DDE9EC',
    image:
      require('../../assets/images/shirt-men-linen.jpg'),
  },
  {
    key: 'pant',
    title: 'Pant',
    titleKey: 'men.pant',
    descriptionKey: 'men.pantDesc',
    tone: '#E9E1D2',
    image:
      require('../../assets/images/pant-chino.jpg'),
  },
  {
    key: 'tailoring',
    title: 'Tailoring',
    titleKey: 'men.tailoring',
    descriptionKey: 'men.tailoringDesc',
    tone: '#E8DCE8',
    image:
      require('../../assets/images/fabric-catalog.jpg'),
  },
];

export default function MenServicesScreen() {
  const router = useRouter();
  const t = useT();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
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

          <Text style={styles.headerTitle}>{t('men.title')}</Text>
          <Text style={styles.headerSubtitle}>
            {t('men.headerSubtitle')}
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
            <Text style={styles.infoBannerText}>{t('men.info')}</Text>
          </View>

          <Text style={styles.sectionTitle}>{t('men.selectService')}</Text>

          <View style={styles.serviceGrid}>
            {MEN_SERVICES.map((service) => (
              <SwatchCard
                key={service.key}
                image={service.image}
                eyebrow={t(service.descriptionKey)}
                title={t(service.titleKey)}
                ctaLabel={t(service.key === 'tailoring' ? 'men.bookPickup' : 'card.view')}
                onPress={() =>
                  router.push(service.key === 'tailoring' ? {
                    pathname: '/services/pickup-booking',
                    params: { service: service.title },
                  } : {
                    pathname: '/shop',
                    params: { audience: 'Men', filter: service.key === 'shirt' ? 'Shirts' : 'Pants' },
                  })
                }
                a11yLabel={t('men.selectItem', {
                  name: t(service.titleKey),
                })}
              />
            ))}
          </View>

          <View style={styles.flowCard}>
            <Text style={styles.flowTitle}>{t('men.flowTitle')}</Text>

            <View style={styles.flowStep}>
              <View style={styles.flowNumber}>
                <Text style={styles.flowNumberText}>1</Text>
              </View>
              <Text style={styles.flowStepText}>{t('men.step1')}</Text>
            </View>
            <View style={styles.flowStep}>
              <View style={styles.flowNumber}>
                <Text style={styles.flowNumberText}>2</Text>
              </View>
              <Text style={styles.flowStepText}>{t('men.step2')}</Text>
            </View>
            <View style={styles.flowStep}>
              <View style={styles.flowNumber}>
                <Text style={styles.flowNumberText}>3</Text>
              </View>
              <Text style={styles.flowStepText}>{t('men.step3')}</Text>
            </View>
            <View style={styles.flowStep}>
              <View style={styles.flowNumber}>
                <Text style={styles.flowNumberText}>4</Text>
              </View>
              <Text style={styles.flowStepText}>{t('men.step4')}</Text>
            </View>
          </View>

          <View style={styles.noteCard}>
            <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
            <Text style={styles.noteText}>{t('men.note')}</Text>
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
  headerTitle: {
    marginTop: 24,
    color: colors.surface,
    fontSize: 29,
    fontFamily: fonts.display,
  },
  headerSubtitle: {
    maxWidth: 330,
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
  serviceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  flowCard: {
    marginTop: 24,
    padding: 17,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  flowTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    marginBottom: 15,
  },
  flowStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  flowNumber: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#FCF6E7',
  },
  flowNumberText: {
    color: '#8B681D',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  flowStepText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.successSurface,
  },
  noteText: {
    flex: 1,
    color: colors.success,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
});
