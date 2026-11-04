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

const MEN_SERVICES = [
  {
    key: 'shirt',
    title: 'Shirt',
    description: 'Book a pickup for shirt stitching or alteration.',
    tone: '#DDE9EC',
    image:
      require('../../assets/images/shirt-men-linen.jpg'),
  },
  {
    key: 'pant',
    title: 'Pant',
    description: 'Book a pickup for pant stitching or alteration.',
    tone: '#E9E1D2',
    image:
      require('../../assets/images/pant-chino.jpg'),
  },
  {
    key: 'tailoring',
    title: 'Tailoring',
    description: 'Request a custom tailoring pickup for your clothing.',
    tone: '#E8DCE8',
    image:
      require('../../assets/images/fabric-catalog.jpg'),
  },
];

export default function MenServicesScreen() {
  const router = useRouter();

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
              accessibilityLabel="Go back"
              style={({ pressed }) => [
                styles.backButton,
                pressed ? styles.backButtonPressed : null,
              ]}
            >
              <Ionicons name="arrow-back" size={21} color={colors.goldLight} />
            </Pressable>
          </View>

          <Text style={styles.headerTitle}>Men’s Services</Text>
          <Text style={styles.headerSubtitle}>
            Choose the service you need and schedule a convenient pickup.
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
              Pickups are available in Kumbakonam and surrounding areas within
              20 km.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Select a service</Text>

          <View style={styles.serviceGrid}>
            {MEN_SERVICES.map((service) => (
              <Pressable
                key={service.key}
                onPress={() =>
                  router.push({
                    pathname: '/services/pickup-booking',
                    params: { service: service.title },
                  })
                }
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
                <Text style={styles.serviceDescription} numberOfLines={2}>
                  {service.description}
                </Text>

                <View style={styles.serviceActionRow}>
                  <Text style={styles.serviceActionText}>Book pickup</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={15}
                    color={colors.primary}
                  />
                </View>
              </Pressable>
            ))}
          </View>

          <View style={styles.flowCard}>
            <Text style={styles.flowTitle}>How pickup booking works</Text>

            <View style={styles.flowStep}>
              <View style={styles.flowNumber}>
                <Text style={styles.flowNumberText}>1</Text>
              </View>
              <Text style={styles.flowStepText}>Choose your service</Text>
            </View>
            <View style={styles.flowStep}>
              <View style={styles.flowNumber}>
                <Text style={styles.flowNumberText}>2</Text>
              </View>
              <Text style={styles.flowStepText}>
                Enter your pickup address
              </Text>
            </View>
            <View style={styles.flowStep}>
              <View style={styles.flowNumber}>
                <Text style={styles.flowNumberText}>3</Text>
              </View>
              <Text style={styles.flowStepText}>
                Select pickup date and time
              </Text>
            </View>
            <View style={styles.flowStep}>
              <View style={styles.flowNumber}>
                <Text style={styles.flowNumberText}>4</Text>
              </View>
              <Text style={styles.flowStepText}>
                Confirm and receive your booking reference
              </Text>
            </View>
          </View>

          <View style={styles.noteCard}>
            <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
            <Text style={styles.noteText}>
              No measurements are needed during this first booking. Our team
              will collect your clothing and handle the next steps.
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
    height: 118,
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
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  serviceDescription: {
    marginTop: 5,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
    minHeight: 32,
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
  flowCard: {
    marginTop: 24,
    padding: 17,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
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
