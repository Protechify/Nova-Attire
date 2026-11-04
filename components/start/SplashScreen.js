import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';

const SPLASH_DURATION_MS = 2000;

export default function SplashScreen() {
  const router = useRouter();
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      router.replace('/home');
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, [fade, router]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Animated.View style={[styles.content, { opacity: fade }]}>
        <View style={styles.logoFrame}>
          <Image
            source={require('../../assets/images/nova-attire-monogram.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Nova Attire logo"
          />
        </View>

        <View style={styles.brandBlock}>
          <Text style={styles.brandName}>
            Nova <Text style={styles.brandNameAccent}>Attire</Text>
          </Text>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.brandSubtitle}>DRESS MAKER</Text>
            <View style={styles.dividerLine} />
          </View>

          <Text style={styles.tagline}>Style for Every You</Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logoFrame: {
    width: 172,
    height: 172,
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
    marginTop: 32,
  },
  brandName: {
    color: colors.surface,
    fontSize: 37,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.6,
  },
  brandNameAccent: {
    color: colors.goldLight,
    fontFamily: 'Outfit_400Regular',
    fontWeight: '400',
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
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 3,
    fontFamily: 'Outfit_700Bold',
  },
  tagline: {
    marginTop: 16,
    color: colors.goldLight,
    fontFamily: 'Outfit_400Regular',
    fontSize: 19,
  },
});
