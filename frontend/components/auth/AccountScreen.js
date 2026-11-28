import { useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { accountRequest } from '../../services/accountApi';
import { useAuthStore } from '../../store/authStore';
import AppButton from '../ui/AppButton';
import { Copy, Field, ui } from '../workflow/WorkflowUI';
import { startUiPreview } from '../../services/uiPreview';

export function accountError(t, code) {
  const key = `account.error.${code}`;
  const message = t(key);
  return message === key ? t('account.error.SERVER_ERROR') : message;
}

export const customerFields = [
  ['name', 'profile.fullName'], ['phone', 'profile.contact'], ['email', 'profile.email'],
  ['address', 'flow.address'], ['area', 'account.area'], ['city', 'account.city'],
  ['pincode', 'flow.pincode'], ['landmark', 'flow.landmark'],
];

export function PasswordField({ label, value, onChangeText, newPassword }) {
  const t = useT(); const [visible, setVisible] = useState(false);
  return <View style={{ gap: 6 }}>
    <Field label={label} value={value} onChangeText={onChangeText} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} autoComplete={newPassword ? 'new-password' : 'current-password'} maxLength={128} />
    <Pressable accessibilityRole="button" onPress={() => setVisible(!visible)} style={styles.textButton}><Copy style={styles.link}>{t(visible ? 'account.hide' : 'account.show')}</Copy></Pressable>
  </View>;
}

export default function AccountScreen({ mode = 'login' }) {
  const t = useT(); const router = useRouter(); const params = useLocalSearchParams();
  // Direct `npx expo start` may not load ENV/frontend.env. Local UI access is the
  // development default; explicitly set false to exercise real authentication.
  const localLogin = __DEV__ && process.env.EXPO_PUBLIC_UI_REVIEW !== 'false';
  const login = useAuthStore((s) => s.login);
  const [identifier, setIdentifier] = useState(typeof params.email === 'string' ? params.email : '');
  const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState('');
  const [profile, setProfile] = useState({ name: '', phone: '', email: '', address: '', area: '', city: '', pincode: '', landmark: '' });
  const [step, setStep] = useState(1); const [code, setCode] = useState('');
  const [customerId, setCustomerId] = useState(''); const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const submitting = useRef(false);
  const passwordValid = () => {
    if (password.length < 10 || password.length > 128) { setError(t('account.error.WEAK_PASSWORD')); return false; }
    if (password !== confirm) { setError(t('account.mismatch')); return false; }
    return true;
  };
  const submit = async () => {
    if (submitting.current) return;
    setError('');
    if (mode === 'login' && localLogin) {
      submitting.current = true; setBusy(true);
      try {
        await startUiPreview();
        setPassword('');
        // Stack.Protected removes Login after access is enabled. The index route
        // redirects after the root navigator has committed its available routes.
      } catch { setError(t('preview.error')); }
      finally { submitting.current = false; setBusy(false); }
      return;
    }
    if (mode === 'register') {
      const digits = profile.phone.replace(/\D/g, '');
      if (!profile.name.trim() || !profile.address.trim() || !profile.area.trim() || !profile.city.trim() || !/^\d{6}$/.test(profile.pincode.trim()) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim()) || !/^[+\d ()-]+$/.test(profile.phone.trim()) || digits.length < 10 || digits.length > 15) { setError(t('account.error.INVALID_DETAILS')); return; }
      if (!passwordValid()) return;
    }
    if (mode !== 'register' && !identifier.trim()) { setError(t(mode === 'login' ? 'profile.email' : 'account.identifier')); return; }
    if (mode === 'login' && !password) { setError(t('account.password')); return; }
    if (mode === 'login' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim())) { setError(t('login.invalidEmail')); return; }
    if (mode === 'forgot' && step === 2 && (!/^\d{8}$/.test(code) || !passwordValid())) { if (!/^\d{8}$/.test(code)) setError(t('account.error.INVALID_RESET_CODE')); return; }
    submitting.current = true; setBusy(true);
    try {
      if (mode === 'login') {
        await login(identifier.trim().toLowerCase(), password); setPassword('');
      } else if (mode === 'register') {
        const result = await accountRequest('/auth/register', { body: { profile, password } });
        setCustomerId(result.customerId); setPassword(''); setConfirm('');
      } else if (step === 1) {
        await accountRequest('/auth/forgot-password', { body: { identifier: identifier.trim() } }); setStep(2);
      } else {
        await accountRequest('/auth/reset-password', { body: { identifier: identifier.trim(), code, password } });
        setDone(true); setPassword(''); setConfirm(''); setCode('');
      }
    } catch (e) { setError(accountError(t, e.code)); }
    finally { submitting.current = false; setBusy(false); }
  };
  const title = t(mode === 'register' ? 'account.register' : mode === 'forgot' ? 'account.forgot' : 'account.login');
  return <SafeAreaView style={styles.safe} edges={['top', 'bottom']}><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
    <View style={styles.brand}>
      {mode !== 'login' ? <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={() => router.replace('/login')} style={styles.back}><Ionicons name="arrow-back" size={24} color={colors.goldLight} /></Pressable> : null}
      <Image source={require('../../assets/images/nova-attire-monogram.png')} style={styles.logo} resizeMode="contain" />
      <Copy title style={styles.brandName}>NOVA attire</Copy><Copy style={{ color: colors.goldLight }}>{t('splash.subtitle')}</Copy>
    </View>
    <View style={styles.card}>
      {customerId ? <>
        <Ionicons name="checkmark-circle" size={44} color={colors.success} /><Copy title>{t('account.created')}</Copy>
        <Copy>{t('account.id')}</Copy><Copy selectable title style={styles.id}>{customerId}</Copy><Copy muted>{t('account.keepId')}</Copy>
        <AppButton label={t('account.login')} onPress={() => router.replace({ pathname: '/login', params: { email: profile.email.trim().toLowerCase() } })} />
      </> : done ? <><Copy title>{t('account.resetDone')}</Copy><AppButton label={t('account.login')} onPress={() => router.replace('/login')} /></> : <>
        <Copy title>{title}</Copy>
        <Copy muted>{t(mode === 'register' ? 'account.registerHint' : mode === 'forgot' ? step === 2 ? 'account.codeSent' : 'account.forgotHint' : 'account.loginHint')}</Copy>
        {mode === 'register' ? <>
          {customerFields.map(([key, label]) => <Field key={key} label={`${t(label)}${key === 'landmark' ? '' : ' *'}`} value={profile[key]} onChangeText={(value) => setProfile((current) => ({ ...current, [key]: value }))} keyboardType={key === 'email' ? 'email-address' : key === 'phone' ? 'phone-pad' : key === 'pincode' ? 'number-pad' : 'default'} autoCapitalize={key === 'email' ? 'none' : 'sentences'} autoCorrect={key !== 'email'} maxLength={key === 'pincode' ? 6 : 500} multiline={key === 'address'} />)}
          <Copy muted>{t('account.emailNote')}</Copy>
          <PasswordField label={`${t('account.password')} *`} value={password} onChangeText={setPassword} newPassword />
          <Copy muted>{t('account.passwordHint')}</Copy>
          <PasswordField label={`${t('account.confirmPassword')} *`} value={confirm} onChangeText={setConfirm} newPassword />
        </> : <>
          <Field label={mode === 'login' ? `${t('profile.email')}${localLogin ? '' : ' *'}` : t('account.identifier')} value={identifier} onChangeText={setIdentifier} keyboardType="email-address" autoComplete="email" autoCapitalize="none" autoCorrect={false} editable={!(mode === 'forgot' && step === 2)} />
          {mode === 'forgot' && step === 2 ? <Field label={t('account.code')} keyboardType="number-pad" maxLength={8} value={code} onChangeText={setCode} autoComplete="one-time-code" /> : null}
          {mode !== 'forgot' || step === 2 ? <PasswordField label={`${t(mode === 'forgot' ? 'account.newPassword' : 'account.password')}${mode === 'login' && localLogin ? '' : ' *'}`} value={password} onChangeText={setPassword} newPassword={mode !== 'login'} /> : null}
          {mode === 'register' || (mode === 'forgot' && step === 2) ? <><Copy muted>{t('account.passwordHint')}</Copy><PasswordField label={t('account.confirmPassword')} value={confirm} onChangeText={setConfirm} newPassword /></> : null}
        </>}
        {error ? <Copy accessibilityRole="alert" style={{ color: colors.error }}>{error}</Copy> : null}
        <AppButton disabled={busy} label={busy ? t('account.busy') : mode === 'forgot' ? t(step === 1 ? 'account.sendCode' : 'account.reset') : title} onPress={submit} />
        {mode === 'login' ? <><AppButton variant="ghost" label={t('account.forgot')} onPress={() => router.push('/forgot-password')} /><Copy muted style={{ textAlign: 'center' }}>{t('account.newCustomer')}</Copy><AppButton variant="ghost" label={t('account.register')} onPress={() => router.push('/register')} /></> : <AppButton variant="ghost" label={t(mode === 'forgot' && step === 2 ? 'account.sendCode' : 'account.login')} disabled={busy} onPress={() => { if (mode === 'forgot' && step === 2) { setStep(1); setCode(''); setError(''); } else router.replace('/login'); }} />}
      </>}
    </View>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primaryDeep }, scroll: { flexGrow: 1, backgroundColor: colors.background, paddingBottom: 32 },
  brand: { backgroundColor: colors.primaryDeep, alignItems: 'center', padding: 24, paddingBottom: 38, borderBottomWidth: 3, borderBottomColor: colors.gold, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  back: { alignSelf: 'flex-start', height: 36, width: 44 }, logo: { width: 84, height: 84 }, brandName: { color: colors.goldLight, fontSize: 30, lineHeight: 40 },
  card: { ...ui.card, marginHorizontal: 20, marginTop: -16, padding: 22, gap: 16 },
  textButton: { alignSelf: 'flex-end', paddingVertical: 6, minHeight: 36 }, link: { color: colors.primary },
  id: { backgroundColor: colors.tileTint, color: colors.primary, padding: 16, borderRadius: 12 },
});
