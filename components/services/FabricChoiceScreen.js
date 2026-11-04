import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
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

const FABRIC_OPTIONS = [
  {
    key: 'existing',
    title: 'I have the cloth',
    description: 'Book a pickup for the cloth you already have.',
    action: 'Book pickup',
    tone: '#E9E1D2',
    image:
      require('../../assets/images/fabric-existing.jpg'),
  },
  {
    key: 'catalog',
    title: 'I need cloth',
    description: 'Book a physical fabric catalog visit from our representative.',
    action: 'Book catalog visit',
    tone: '#DDE9EC',
    image:
      require('../../assets/images/fabric-catalog.jpg'),
  },
];

export default function FabricChoiceScreen() {
  const router = useRouter();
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
              accessibilityLabel="Go back"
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

          <Text style={styles.headerTitle}>Do you have the cloth?</Text>
          <Text style={styles.headerSubtitle}>
            Choose the option that matches your requirement.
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
              If you need cloth, our representative will visit you with a
              physical fabric catalog. The catalog is not available digitally
              in the app.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Choose one option</Text>

          <View style={styles.optionGrid}>
            {FABRIC_OPTIONS.map((option) => (
              <Pressable
                key={option.key}
                onPress={() => handleOptionPress(option.key)}
                accessibilityRole="button"
                accessibilityLabel={option.title}
                style={({ pressed }) => [
                  styles.optionCard,
                  pressed ? styles.optionCardPressed : null,
                ]}
              >
                <View
                  style={[styles.optionImageWrap, { backgroundColor: option.tone }]}
                >
                  <Image
                    source={option.image}
                    style={styles.optionImage}
                    resizeMode="cover"
                    accessibilityLabel={option.title}
                  />
                </View>

                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDescription} numberOfLines={3}>
                  {option.description}
                </Text>

                <View style={styles.optionActionRow}>
                  <Text style={styles.optionActionText}>{option.action}</Text>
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
              name="storefront-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.noteText}>
              For the catalog visit, choose a date and time for our
              representative to bring the fabric collection to your address.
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
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    maxWidth: 340,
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
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionCard: {
    width: '48.5%',
    marginBottom: 14,
    padding: 9,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  optionCardPressed: {
    backgroundColor: '#FCFBF8',
    opacity: 0.88,
  },
  optionImageWrap: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
  },
  optionImage: {
    width: '100%',
    height: '100%',
  },
  optionTitle: {
    marginTop: 10,
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  optionDescription: {
    marginTop: 5,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
    minHeight: 48,
  },
  optionActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE1',
  },
  optionActionText: {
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
    backgroundColor: '#EEF3F4',
  },
  noteText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
});
