import { useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useT } from '../../constants/i18n';
import { colors } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { accountRequest } from '../../services/accountApi';
import { accountError, PasswordField } from './AccountScreen';
import { Copy, Page } from '../workflow/WorkflowUI';
import AppButton from '../ui/AppButton';

export default function ChangePasswordScreen() {
  const t = useT(); const router = useRouter(); const pending = useRef(false);
  const token = useAuthStore((s) => s.token); const logout = useAuthStore((s) => s.logout);
  const [current, setCurrent] = useState(''); const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const save = async () => {
    if (pending.current) return;
    if (password.length < 10 || password.length > 128) { setError(t('account.error.WEAK_PASSWORD')); return; }
    if (password !== confirm) { setError(t('account.mismatch')); return; }
    pending.current = true; setBusy(true); setError('');
    try {
      await accountRequest('/auth/change-password', { token, body: { currentPassword: current, password } });
      setCurrent(''); setPassword(''); setConfirm('');
      await logout(); router.replace('/login');
    } catch (e) { setError(accountError(t, e.code)); }
    finally { pending.current = false; setBusy(false); }
  };
  return <Page title={t('account.changePassword')} subtitle={t('account.changePasswordHint')}>
    <PasswordField label={t('account.temporaryPassword')} value={current} onChangeText={setCurrent} />
    <PasswordField label={t('account.newPassword')} value={password} onChangeText={setPassword} newPassword />
    <PasswordField label={t('account.confirmPassword')} value={confirm} onChangeText={setConfirm} newPassword />
    {error ? <Copy accessibilityRole="alert" style={{ color: colors.error }}>{error}</Copy> : null}
    <AppButton disabled={busy} label={t(busy ? 'account.busy' : 'account.changePassword')} onPress={save} />
    <AppButton disabled={busy} variant="ghost" label={t('account.logout')} onPress={logout} />
  </Page>;
}
