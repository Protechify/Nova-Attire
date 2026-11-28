import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { usePreviewStore } from '../store/previewStore';
import { useCustomerStore } from '../store/customerStore';

export function accountApiUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
  if (configured) return configured;
  if (!__DEV__) throw Object.assign(new Error('API_NOT_CONFIGURED'), { code: 'API_NOT_CONFIGURED' });
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host || (Platform.OS === 'android' ? '10.0.2.2' : 'localhost')}:3001`;
}

export async function accountRequest(path, { method = 'POST', body, token } = {}) {
  if (__DEV__ && usePreviewStore.getState().active) {
    if (path === '/me' && ['GET', 'PUT'].includes(method)) {
      if (method === 'PUT') useCustomerStore.getState().saveProfile(body.profile);
      return { customerId: null, role: 'customer', profile: useCustomerStore.getState().profile };
    }
    throw Object.assign(new Error('PREVIEW_ONLY'), { code: 'PREVIEW_ONLY' });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${accountApiUrl()}${path}`, {
      method, signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await response.json();
    if (!response.ok) throw Object.assign(new Error(result.error || 'SERVER_ERROR'), { code: result.error || 'SERVER_ERROR' });
    return result;
  } catch (error) {
    if (error.code) throw error;
    throw Object.assign(new Error('NETWORK_ERROR'), { code: 'NETWORK_ERROR' });
  } finally { clearTimeout(timer); }
}
