import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';

const WOMEN_SERVICES = [
  {
    key: 'ready-made',
    title: 'Ready-made',
    description: 'Browse women’s clothing, kurti, saree and blouse styles.',
    action: 'Shop now',
    tone: '#E8DCE8',
    image:
      require('../../assets/images/kurti-printed.jpg'),
  },
  {
    key: 'tailoring',
    title: 'Tailoring',
    description: 'Book chudidhar, jacket, shirt, pant and other tailoring.',
    action: 'Explore tailoring',
    tone: '#DDE9EC',
    image:
      require('../../assets/images/fabric-catalog.jpg'),
  },
];

export default function WomenServicesScreen() {
  const router = useRouter();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  const handleServicePress = (serviceKey) => {
    if (serviceKey === 'ready-made') {
      router.push('/shop');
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
              accessibilityLabel="Go back"
              style={({ pressed }) => [
                styles.backButton,
                pressed ? styles.backButtonPressed : null,
              ]}
            >
              <Ionicons name="arrow-back" size={21} color={colors.goldLight} />
            </Pressable>
          </View>

          <Text style={styles.headerTitle}>Women’s Services</Text>
          <Text style={styles.headerSubtitle}>
            Shop ready-made clothing or book a tailoring service.
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.infoBanner}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.infoBannerText}>
              Choose Ready-made to shop online, or choose Tailoring to book a
              pickup or fabric catalog visit.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Select a service</Text>

          <View style={styles.serviceGrid}>
            {WOMEN_SERVICES.map((service) => (
              <Pressable
                key={service.key}
                onPress={() => handleServicePress(service.key)}
                accessibilityRole="button"
                accessibilityLabel={`Select ${service.title}`}
                style={({ pressed }) => [
                  styles.serviceCard,
                  pressed ? styles.serviceCardPressed : null,
                ]}
              >
                <View
                  style={[styles.serviceImageWrap, { backgroundColor: service.tone }]}
                >
                  <Image
                    source={service.image}
                    style={styles.serviceImage}
                    resizeMode="cover"
                    accessibilityLabel={`${service.title} service`}
                  />
                </View>

                <Text style={styles.serviceTitle}>{service.title}</Text>
                <Text style={styles.serviceDescription} numberOfLines={3}>
                  {service.description}
                </Text>

                <View style={styles.serviceActionRow}>
                  <Text style={styles.serviceActionText}>{service.action}</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={15}
                    color={colors.primary}
                  />
                </View>
              </Pressable>
            ))}
          </View>

          <View style={styles.noteCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color={colors.success}
            />
            <Text style={styles.noteText}>
              For tailoring, you can use your existing cloth or request a
              physical fabric catalog visit from our representative.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingBottom: 34,
  },
  header: {
    backgroundColor: colors.primary,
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
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    maxWidth: 330,
    marginTop: 8,
    color: '#C6D4D8',
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 20,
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
    backgroundColor: '#EEF3F4',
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
  serviceCard: {
    width: '48.5%',
    marginBottom: 14,
    padding: 9,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  serviceCardPressed: {
    backgroundColor: '#FCFBF8',
    opacity: 0.88,
  },
  serviceImageWrap: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
  },
  serviceImage: {
    width: '100%',
    height: '100%',
  },
  serviceTitle: {
    marginTop: 10,
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  serviceDescription: {
    marginTop: 5,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
    minHeight: 48,
  },
  serviceActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE1',
  },
  serviceActionText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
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
