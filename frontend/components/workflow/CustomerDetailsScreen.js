import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useT } from '../../constants/i18n';
import { colors } from '../../constants/colors';
import { useCustomerStore } from '../../store/customerStore';
import { useAuthStore } from '../../store/authStore';
import { accountRequest } from '../../services/accountApi';
import { accountError, customerFields } from '../auth/AccountScreen';
import AppButton from '../ui/AppButton';
import { Copy, Field, Page } from './WorkflowUI';

export default function CustomerDetailsScreen() {
  const router = useRouter(); const t = useT();
  const profile = useCustomerStore((s) => s.profile);
  const save = useCustomerStore((s) => s.saveProfile);
  const token = useAuthStore((s) => s.token);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', area: '', city: '', pincode: '', landmark: '', ...profile });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const result = await accountRequest('/me', { method: 'PUT', token, body: { profile: form } });
      save(result.profile); router.back();
    } catch (e) {
      setError(accountError(t, e.code));
      if (e.code === 'UNAUTHORIZED') { await useAuthStore.getState().logout(); router.replace('/login'); }
    } finally { setBusy(false); }
  };
  return <Page title={t('flow.details')} subtitle={t('flow.detailsHint')}>
    {customerFields.map(([key, label]) => <Field key={key} label={`${t(label)}${key === 'landmark' ? '' : ' *'}`} value={form[key]} onChangeText={(value) => { setError(''); setForm((current) => ({ ...current, [key]: value })); }} keyboardType={key === 'phone' ? 'phone-pad' : key === 'pincode' ? 'number-pad' : key === 'email' ? 'email-address' : 'default'} autoCapitalize={key === 'email' ? 'none' : 'sentences'} multiline={key === 'address'} maxLength={key === 'pincode' ? 6 : 500} editable={key !== 'email' || !profile?.email} />)}
    {error ? <Copy accessibilityRole="alert" style={{ color: colors.error }}>{error}</Copy> : null}
    <AppButton disabled={busy} label={t(busy ? 'account.busy' : 'common.save')} onPress={submit} />
  </Page>;
}
