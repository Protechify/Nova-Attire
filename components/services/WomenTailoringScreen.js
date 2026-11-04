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

const WOMEN_TAILORING_CATEGORIES = [
  {
    key: 'chudidhar',
    title: 'Chudidhar',
    description: 'Book chudidhar stitching and alteration.',
    image:
      require('../../assets/images/kurti-printed.jpg'),
    tone: '#E8DCE8',
  },
  {
    key: 'jacket',
    title: 'Jacket',
    description: 'Book custom jacket tailoring.',
    image:
      require('../../assets/images/tailoring-thread.jpg'),
    tone: '#DDE9EC',
  },
  {
    key: 'shirt-for-girls',
    title: 'Shirt for girls',
    description: 'Book a girls’ shirt pickup.',
    image:
      require('../../assets/images/shirt-white.jpg'),
    tone: '#E9E1D2',
  },
  {
    key: 'pant-for-girls',
    title: 'Pant for girls',
    description: 'Book a girls’ pant pickup.',
    image:
      require('../../assets/images/fabric-rolls.jpg'),
    tone: '#DDE9EC',
  },
  {
    key: 'blouse',
    title: 'Blouse',
    description: 'Book blouse stitching or alteration.',
    image:
      require('../../assets/images/blouse-embroidered.jpg'),
    tone: '#E8DCE8',
  },
  {
    key: 'salwar',
    title: 'Salwar',
    description: 'Book salwar stitching and alteration.',
    image:
      require('../../assets/images/blouse-design.jpg'),
    tone: '#E9E1D2',
  },
  {
    key: 'kurti',
    title: 'Kurti',
    description: 'Book kurti stitching and alteration.',
    image:
      require('../../assets/images/kurti-maroon.jpg'),
    tone: '#E8DCE8',
  },
];

export default function WomenTailoringScreen() {
  const router = useRouter();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/services/women');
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

          <Text style={styles.headerTitle}>Women’s Tailoring</Text>
          <Text style={styles.headerSubtitle}>
            Choose the clothing category you want to get tailored.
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
              After selecting a category, choose whether you already have the
              cloth or need a physical fabric catalog visit.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Select a category</Text>

          <View style={styles.categoryGrid}>
            {WOMEN_TAILORING_CATEGORIES.map((category) => (
              <Pressable
                key={category.key}
                onPress={() =>
                  router.push({
                    pathname: '/services/fabric-choice',
                    params: { category: category.title },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`Select ${category.title}`}
                style={({ pressed }) => [
                  styles.categoryCard,
                  pressed ? styles.categoryCardPressed : null,
                ]}
              >
                <View
                  style={[styles.categoryImageWrap, { backgroundColor: category.tone }]}
                >
                  <Image
                    source={category.image}
                    style={styles.categoryImage}
                    resizeMode="cover"
                    accessibilityLabel={`${category.title} clothing`}
                  />
                </View>

                <Text style={styles.categoryTitle}>{category.title}</Text>
                <Text style={styles.categoryDescription} numberOfLines={2}>
                  {category.description}
                </Text>

                <View style={styles.categoryActionRow}>
                  <Text style={styles.categoryActionText}>Select</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={15}
                    color={colors.primary}
                  />
                </View>
              </Pressable>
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
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48.5%',
    marginBottom: 14,
    padding: 9,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  categoryCardPressed: {
    backgroundColor: '#FCFBF8',
    opacity: 0.88,
  },
  categoryImageWrap: {
    width: '100%',
    height: 125,
    borderRadius: 12,
    overflow: 'hidden',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryTitle: {
    marginTop: 10,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  categoryDescription: {
    marginTop: 5,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
    minHeight: 32,
  },
  categoryActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE1',
  },
  categoryActionText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
});
