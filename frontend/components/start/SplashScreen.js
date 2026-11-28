import Text from '../ui/AppText';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Image, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { makeT } from '../../constants/i18n';
import { fonts, typeScale } from '../../constants/typography';
import { useLanguageStore } from '../../store/languageStore';
import LanguageSwitch from '../ui/LanguageSwitch';
import AppButton from '../ui/AppButton';

export default function SplashScreen() {
  const router = useRouter();
  const language = useLanguageStore((state) => state.language);
  const t = makeT(language);
  const fade = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;
  const navigated = useRef(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(sweep, {
        toValue: 1,
        duration: 900,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, sweep]);

  const handleLanguageSelected = () => {
    if (navigated.current) {
      return;
    }
    navigated.current = true;
    router.replace('/login');
  };

  const sweepScale = sweep.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <Animated.View style={[styles.content, { opacity: fade }]}>
        <View style={styles.logoFrame}>
          <Image
            source={require('../../assets/images/nova-attire-monogram.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="NOVA attire logo"
          />
        </View>

        <View style={styles.brandBlock}>
          <Text style={styles.brandName}>
            NOVA <Text style={styles.brandNameAccent}>attire</Text>
          </Text>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.brandSubtitle}>{t('splash.subtitle')}</Text>
            <View style={styles.dividerLine} />
          </View>

          <Animated.View
            style={[
              styles.sweepTrack,
              { transform: [{ scaleX: sweepScale }] },
            ]}
            accessibilityElementsHidden
            importantForAccessibility="no"
          >
            <View style={styles.sweepLine} />
          </Animated.View>

          <Text style={styles.tagline}>{t('splash.tagline')}</Text>
        </View>

        <View style={styles.languageBlock}>
          <AppButton label={t('flow.getStarted')} icon="arrow-forward" onPress={handleLanguageSelected} />
          <Text style={styles.languagePrompt}>
            {t('splash.chooseLanguage')}
          </Text>
          <LanguageSwitch />
        </View>
      </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primaryDeep,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 28,
  },
  logoFrame: {
    width: 168,
    height: 168,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.gold,
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 9,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  brandBlock: {
    alignItems: 'center',
    marginTop: 30,
  },
  brandName: {
    color: colors.surface,
    fontSize: 37,
    fontFamily: fonts.display,
    letterSpacing: -0.4,
  },
  brandNameAccent: {
    color: colors.goldLight,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 15,
  },
  dividerLine: {
    width: 38,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: colors.gold,
  },
  brandSubtitle: {
    color: colors.gold,
    fontSize: 13,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
    letterSpacing: 2,
  },
  sweepTrack: {
    marginTop: 18,
    width: 180,
    alignItems: 'center',
  },
  sweepLine: {
    width: '100%',
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.gold,
  },
  tagline: {
    marginTop: 14,
    color: colors.goldLight,
    fontFamily: fonts.ui,
    fontSize: typeScale.body,
  },
  languageBlock: {
    width: '100%',
    marginTop: 42,
    alignItems: 'center',
    gap: 14,
  },
  languagePrompt: {
    color: colors.surface,
    fontSize: typeScale.caption,
    fontFamily: fonts.uiSemi,
    fontWeight: '600',
  },
});
