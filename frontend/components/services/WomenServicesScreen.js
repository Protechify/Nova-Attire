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

const WOMEN_SERVICES = [
  {
    key: 'ready-made',
    titleKey: 'women.readyMade',
    descriptionKey: 'women.readyMadeDesc',
    actionKey: 'women.shopNow',
    tone: '#E8DCE8',
    image:
      require('../../assets/images/kurti-printed.jpg'),
  },
  {
    key: 'tailoring',
    titleKey: 'women.tailoring',
    descriptionKey: 'women.tailoringDesc',
    actionKey: 'women.exploreTailoring',
    tone: '#DDE9EC',
    image:
      require('../../assets/images/fabric-catalog.jpg'),
  },
];

export default function WomenServicesScreen() {
  const router = useRouter();
  const t = useT();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  const handleServicePress = (serviceKey) => {
    if (serviceKey === 'ready-made') {
      router.push({ pathname: '/shop', params: { audience: 'Women', filter: 'All' } });
    } else {
      router.push('/services/women-tailoring');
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

          <Text style={styles.headerTitle}>{t('women.title')}</Text>
          <Text style={styles.headerSubtitle}>
            {t('women.subtitle')}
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
            <Text style={styles.infoBannerText}>{t('women.info')}</Text>
          </View>

          <Text style={styles.sectionTitle}>{t('women.selectService')}</Text>

          <View style={styles.serviceGrid}>
            {WOMEN_SERVICES.map((service) => (
              <SwatchCard
                key={service.key}
                image={service.image}
                eyebrow={t(service.descriptionKey)}
                title={t(service.titleKey)}
                ctaLabel={t(service.actionKey)}
                onPress={() => handleServicePress(service.key)}
                a11yLabel={t('women.selectItem', {
                  name: t(service.titleKey),
                })}
              />
            ))}
          </View>

          <View style={styles.noteCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color={colors.success}
            />
            <Text style={styles.noteText}>{t('women.note')}</Text>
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
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 10,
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
