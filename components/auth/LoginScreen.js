import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors } from '../../constants/colors';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const validateForm = () => {
    const nextErrors = {};
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      nextErrors.email = 'Enter your email address';
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    }

    if (!password) {
      nextErrors.password = 'Enter your password';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = () => {
    setIsAuthenticated(false);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    window.setTimeout(() => {
      setIsLoading(false);
      setIsAuthenticated(true);
    }, 700);
  };

  const handleRegistration = () => {
    Alert.alert(
      'Nova Attire',
      'Registration will be added after this Login screen is approved.',
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.brandPanel}>
          <Text style={styles.tagline}>Style for Every You</Text>
          <View style={styles.brandRule} />
        </View>

        <View style={styles.formCard}>
          <View style={styles.introRow}>
            <View style={styles.introCopy}>
              <Text style={styles.welcomeText}>Welcome back</Text>
              <Text style={styles.subtitleText}>
                Sign in to access your Nova Attire account.
              </Text>
            </View>

            <View style={styles.demoBadge}>
              <Ionicons name="sparkles-outline" size={12} color={colors.gold} />
              <Text style={styles.demoBadgeText}>Demo</Text>
            </View>
          </View>

          {isAuthenticated ? (
            <View style={styles.successBanner}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.success}
              />
              <Text style={styles.successText}>
                Login successful. This is the demo Login screen.
              </Text>
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email address</Text>
            <TextInput
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (errors.email) {
                  setErrors((current) => ({ ...current, email: undefined }));
                }
              }}
              placeholder="you@example.com"
              placeholderTextColor="#9AA5AA"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              returnKeyType="next"
              style={[styles.input, errors.email ? styles.inputError : null]}
              accessibilityLabel="Email address"
            />
            {errors.email ? (
              <Text style={styles.errorText}>{errors.email}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View
              style={[
                styles.passwordContainer,
                errors.password ? styles.inputError : null,
              ]}
            >
              <TextInput
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  if (errors.password) {
                    setErrors((current) => ({
                      ...current,
                      password: undefined,
                    }));
                  }
                }}
                placeholder="Enter your password"
                placeholderTextColor="#9AA5AA"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                style={styles.passwordInput}
                accessibilityLabel="Password"
              />
              <Pressable
                onPress={() => setShowPassword((current) => !current)}
                hitSlop={12}
                style={styles.visibilityButton}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>
            {errors.password ? (
              <Text style={styles.errorText}>{errors.password}</Text>
            ) : null}
          </View>

          <Pressable
            onPress={handleLogin}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel="Sign in"
            style={({ pressed }) => [
              styles.loginButton,
              isLoading ? styles.loginButtonDisabled : null,
              pressed && !isLoading ? styles.loginButtonPressed : null,
            ]}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.goldLight} />
            ) : (
              <>
                <Text style={styles.loginButtonText}>Sign in</Text>
                <Ionicons
                  name="arrow-forward"
                  size={19}
                  color={colors.goldLight}
                />
              </>
            )}
          </Pressable>

          <View style={styles.registrationRow}>
            <Text style={styles.registrationText}>
              New to Nova Attire?{' '}
            </Text>
            <Pressable
              onPress={handleRegistration}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Create an account"
            >
              <Text style={styles.registrationLink}>Create account</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footerText}>
          Customer account access for pickups, tailoring and shopping
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  brandPanel: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingTop: 62,
    paddingBottom: 60,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  tagline: {
    marginTop: 18,
    color: colors.goldLight,
    fontFamily: 'Outfit_400Regular',
    fontSize: 17,
  },
  brandRule: {
    width: 48,
    height: 1,
    marginTop: 10,
    backgroundColor: colors.gold,
  },
  formCard: {
    marginTop: -21,
    marginHorizontal: 20,
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 24,
    borderRadius: 24,
    backgroundColor: colors.surface,
    shadowColor: '#17252C',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  introRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  introCopy: {
    flex: 1,
  },
  welcomeText: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.5,
  },
  subtitleText: {
    marginTop: 7,
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 20,
  },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#FCF6E7',
    borderWidth: 1,
    borderColor: '#EED9A7',
  },
  demoBadgeText: {
    color: '#8B681D',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 0.4,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 18,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: colors.successSurface,
  },
  successText: {
    flex: 1,
    color: colors.success,
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 18,
  },
  fieldGroup: {
    marginTop: 18,
  },
  fieldLabel: {
    marginBottom: 8,
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  input: {
    height: 52,
    paddingHorizontal: 15,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FCFBF8',
    color: colors.text,
    fontSize: 15,
    fontFamily: 'Outfit_400Regular',
  },
  inputError: {
    borderColor: colors.error,
    backgroundColor: '#FFF9F8',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FCFBF8',
    paddingRight: 8,
  },
  passwordInput: {
    flex: 1,
    height: 50,
    paddingHorizontal: 15,
    color: colors.text,
    fontSize: 15,
    fontFamily: 'Outfit_400Regular',
  },
  visibilityButton: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 6,
    color: colors.error,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  loginButton: {
    height: 54,
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  loginButtonPressed: {
    backgroundColor: colors.primaryMuted,
  },
  loginButtonDisabled: {
    opacity: 0.72,
  },
  loginButtonText: {
    color: colors.goldLight,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 0.2,
  },
  registrationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 20,
  },
  registrationText: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
  },
  registrationLink: {
    color: '#9A721F',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    textDecorationLine: 'underline',
  },
  footerText: {
    marginTop: 24,
    paddingHorizontal: 24,
    color: '#8A969B',
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
    textAlign: 'center',
  },
});
