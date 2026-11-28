import Text from '../ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';

const WORKFLOWS = [
  {
    icon: 'shirt-outline',
    title: "Men's clothing pickup",
    description: 'Shirt, pant and tailoring pickup services.',
    steps: [
      'Choose your service',
      'Enter the pickup address',
      'Select pickup date and time',
      'Confirm the booking',
      'Track pickup and delivery',
    ],
  },
  {
    icon: 'storefront-outline',
    title: "Women's ready-made clothing",
    description: 'Browse, shop and receive NOVA attire styles.',
    steps: [
      'Browse ready-made products',
      'Choose size and colour',
      'Add the item to your cart',
      'Confirm your delivery address',
      'Track the order',
    ],
  },
  {
    icon: 'scissors-outline',
    title: "Women's tailoring: existing fabric",
    description: 'Book tailoring when you already have the fabric.',
    steps: [
      'Choose the clothing category',
      'Enter the pickup address',
      'Select pickup date and time',
      'Confirm the booking',
      'Track tailoring and delivery',
    ],
  },
  {
    icon: 'home-outline',
    title: "Women's tailoring: fabric required",
    description: 'Request a physical fabric catalog visit at your home.',
    steps: [
      'Choose the clothing category',
      'Book a physical catalog visit',
      'Select visit date, time and address',
      'A representative brings the fabric catalog',
      'Select fabric and track tailoring',
    ],
  },
];

export default function StartScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heroPanel}>
          <Text style={styles.appName}>NOVA attire</Text>
          <Text style={styles.tagline}>Style for Every You</Text>
          <Text style={styles.heroDescription}>
            Book clothing pickups, shop ready-made styles, request expert
            tailoring and follow every order from one simple app.
          </Text>
        </View>

        <View style={styles.contentPanel}>
          <Text style={styles.sectionTitle}>How NOVA attire works</Text>
          <Text style={styles.sectionSubtitle}>
            Choose the service that fits your wardrobe.
          </Text>

          <View style={styles.workflowList}>
            {WORKFLOWS.map((workflow) => (
              <View key={workflow.title} style={styles.workflowCard}>
                <View style={styles.workflowHeader}>
                  <View style={styles.workflowIcon}>
                    <Ionicons
                      name={workflow.icon}
                      size={22}
                      color={colors.gold}
                    />
                  </View>
                  <View style={styles.workflowCopy}>
                    <Text style={styles.workflowTitle}>{workflow.title}</Text>
                    <Text style={styles.workflowDescription}>
                      {workflow.description}
                    </Text>
                  </View>
                </View>

                <View style={styles.workflowSteps}>
                  {workflow.steps.map((step, index) => (
                    <View key={step} style={styles.stepRow}>
                      <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>{index + 1}</Text>
                      </View>
                      <Text style={styles.stepText}>{step}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>

          <View style={styles.serviceNote}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.serviceNoteText}>
              Our service area is Patteswaram and locations within 20 km of our
              service centre.
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/login')}
            accessibilityRole="button"
            accessibilityLabel="Let's get started with NOVA attire"
            style={({ pressed }) => [
              styles.getStartedButton,
              pressed ? styles.getStartedButtonPressed : null,
            ]}
          >
            <Text style={styles.getStartedButtonText}>Let's get started</Text>
            <Ionicons name="arrow-forward" size={20} color={colors.goldLight} />
          </Pressable>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <Pressable
              onPress={() => router.push('/login')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Sign in"
            >
              <Text style={styles.loginLink}>Sign in</Text>
            </Pressable>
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
  },
  heroPanel: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 42,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  appName: {
    marginTop: 20,
    color: colors.surface,
    fontSize: 31,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.6,
  },
  tagline: {
    marginTop: 7,
    color: colors.goldLight,
    fontFamily: 'Outfit_400Regular',
    fontSize: 17,
  },
  heroDescription: {
    maxWidth: 310,
    marginTop: 16,
    color: '#D9E2E5',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    fontFamily: 'Outfit_400Regular',
  },
  contentPanel: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 24,
    backgroundColor: colors.background,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
    fontFamily: 'Outfit_700Bold',
  },
  sectionSubtitle: {
    marginTop: 7,
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  featureCard: {
    width: '48%',
    minHeight: 146,
    marginBottom: 14,
    padding: 15,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  featureIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#FCF6E7',
  },
  featureTitle: {
    marginTop: 12,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  featureDescription: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Outfit_400Regular',
  },
  workflowList: {
    marginTop: 18,
  },
  workflowCard: {
    marginBottom: 14,
    padding: 16,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
  },
  workflowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  workflowIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#FCF6E7',
  },
  workflowCopy: {
    flex: 1,
  },
  workflowTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  workflowDescription: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Outfit_400Regular',
  },
  workflowSteps: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEE7DA',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 9,
  },
  stepNumber: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#FCF6E7',
  },
  stepNumberText: {
    color: '#8B681D',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  stepText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Outfit_400Regular',
  },
  serviceNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 4,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#EEF3F4',
  },
  serviceNoteText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Outfit_400Regular',
  },
  getStartedButton: {
    height: 54,
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  getStartedButtonPressed: {
    backgroundColor: colors.primaryMuted,
  },
  getStartedButtonText: {
    color: colors.goldLight,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
    fontFamily: 'Outfit_700Bold',
  },
  loginRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 17,
  },
  loginText: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
  },
  loginLink: {
    color: '#9A721F',
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
    fontFamily: 'Outfit_700Bold',
  },
});
