import { useAuthStore } from '../store/authStore';
import { usePreviewStore } from '../store/previewStore';
import { openCustomer } from './customerSession';

export async function startUiPreview() {
  if (!__DEV__) throw new Error('UI preview is available only in development.');
  if (useAuthStore.getState().token) throw new Error('Log out before opening UI preview.');
  // A fresh namespace excludes old generated fixtures and retains only user-entered records.
  await openCustomer('LOCAL-UI-REVIEW', null);
  useAuthStore.setState({ token: null, customerId: null, role: null, mustChangePassword: false, locationConfirmed: false });
  usePreviewStore.getState().setActive(true);
}
