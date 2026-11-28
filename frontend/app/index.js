import SplashScreen from '../components/start/SplashScreen';
import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { usePreviewStore } from '../store/previewStore';
import { sessionDestination } from '../services/sessionDestination';

export default function IndexRoute() {
  const token = useAuthStore((s) => s.token);
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);
  const locationConfirmed = useAuthStore((s) => s.locationConfirmed);
  const localSession = usePreviewStore((s) => s.active);
  const destination = sessionDestination({ token, localSession, development: __DEV__, mustChangePassword, locationConfirmed });
  return destination ? <Redirect href={destination} /> : <SplashScreen />;
}
