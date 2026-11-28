import { useEffect, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { useBookingStore } from '../../store/bookingStore';
import { useOrderStore } from '../../store/orderStore';
import { useCustomerStore } from '../../store/customerStore';
import { useLocationStore } from '../../store/locationStore';
import { validateServiceArea, hasValidCoordinates } from '../../services/locationValidation';
import AppButton from '../ui/AppButton';
import { Choice, Copy, Field, Page, ui } from './WorkflowUI';

const times = ['09:00', '11:00', '14:00', '16:00', '18:00'];
function localDate(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
export default function LogisticsScreen() {
  const t = useT(); const router = useRouter();
  const bookings = useBookingStore((s) => s.bookings); const orders = useOrderStore((s) => s.orders);
  const addBooking = useBookingStore((s) => s.addBooking); const cancelBooking = useBookingStore((s) => s.cancelBooking);
  const profile = useCustomerStore((s) => s.profile);
  const location = useLocationStore((s) => s.location);
  const eligibleOrders = [...bookings.filter((b) => b.type !== 'transport'), ...orders].filter((b) => !b.cancelled && !['Delivered', 'Completed'].includes(b.statuses[b.currentStatus]));
  const transport = bookings.filter((b) => b.type === 'transport');
  const [orderId, setOrderId] = useState(''); const [kind, setKind] = useState('pickup');
  const [address, setAddress] = useState(profile?.address || '');
  const [pin, setPin] = useState(location);
  useEffect(() => { if (location) { setPin(location); setAddress(location.address || ''); } }, [location]);
  const [date, setDate] = useState(''); const [time, setTime] = useState('');
  const dates = useMemo(() => Array.from({ length: 7 }, (_, i) => { const next = new Date(); next.setDate(next.getDate() + i); return localDate(next); }), []);
  const selected = eligibleOrders.find((b) => b.id === orderId);
  const request = () => {
    if (!selected || !address.trim() || !date || !time || new Date(`${date}T${time}:00`).getTime() <= Date.now()) { Alert.alert(t('flow.logistics'), t('flow.slotError')); return; }
    const area = validateServiceArea(pin || {});
    if (!area.isValid) { Alert.alert(t('location.alertOutsideTitle'), t('location.chooseWithin')); return; }
    if (kind === 'delivery' && !['Ready for Delivery', 'Ready', 'Out for Delivery'].includes(selected.statuses[selected.currentStatus])) { Alert.alert(t('flow.delivery'), t('flow.deliveryReady')); return; }
    if (transport.some((b) => b.orderId === orderId && b.kind === kind && !b.cancelled)) { Alert.alert(t('flow.logistics'), t('flow.duplicate')); return; }
    const reference = `NV-T-${Date.now()}`;
    addBooking({ id: reference, reference, type: 'transport', kind, orderId, title: selected.title, service: selected.service, name: profile?.name || '', phone: profile?.phone || '', address: address.trim(), latitude: pin.latitude, longitude: pin.longitude, distanceKm: area.distanceKm, bookingDate: localDate(new Date()), scheduledDate: `${date} ${time}`, requestedDate: date, requestedTime: time, currentStatus: 0, statuses: ['Awaiting shop confirmation', 'Scheduled', 'Completed'], timestamps: [new Date().toISOString(), '', ''], demo: false });
    setDate(''); setTime(''); Alert.alert(t('flow.requested'), t('flow.requestedHint'));
  };
  return <Page title={t('flow.logistics')} subtitle={t('flow.logisticsHint')}>
    {eligibleOrders.length ? <>
      <Copy title>{t('flow.chooseOrder')}</Copy>
      {eligibleOrders.map((order) => <Choice key={order.id} label={`${order.reference} · ${order.title}`} selected={order.id === orderId} onPress={() => { setOrderId(order.id); const ownPin = hasValidCoordinates(order) ? order : location; setPin(ownPin); setAddress(ownPin?.address || order.address || profile?.address || ''); }} />)}
      <View style={ui.row}>{['pickup', 'delivery'].map((key) => <Choice key={key} label={t(`flow.${key}`)} selected={key === kind} onPress={() => setKind(key)} />)}</View>
      {selected?.measurementStatus === 'pending' ? <Copy>{t('flow.measurementPending')}</Copy> : null}
      <Field label={t('flow.address')} multiline value={address} onChangeText={(value) => { setAddress(value); setPin(null); }} />
      <AppButton variant="ghost" label={t('home.changeLocation')} onPress={() => router.push('/location/pick')} />
      <Copy>{t('flow.date')}</Copy><View style={ui.row}>{dates.map((value) => <Choice key={value} label={value} selected={date === value} onPress={() => setDate(value)} />)}</View>
      <Copy>{t('flow.time')}</Copy><View style={ui.row}>{times.map((value) => <Choice key={value} label={value} selected={time === value} onPress={() => setTime(value)} />)}</View>
      <AppButton label={t('flow.confirm')} onPress={request} />
    </> : <View style={ui.card}><Copy muted>{t('flow.noOrders')}</Copy><AppButton label={t('flow.newOrder')} onPress={() => router.push('/new-order')} /></View>}
    <Copy title>{t('flow.logistics')}</Copy>
    {!transport.length ? <Copy muted>{t('flow.noLogistics')}</Copy> : transport.map((booking) => <View key={booking.id} style={ui.card}><Copy title>{t(`flow.${booking.kind}`)}</Copy><Copy>{booking.orderId}</Copy><Copy>{booking.scheduledDate}</Copy><Copy>{booking.address}</Copy><Copy style={{ color: booking.cancelled ? colors.error : colors.primary }}>{booking.cancelled ? t('bookings.status.Cancelled') : t('flow.pending')}</Copy>{!booking.cancelled ? <AppButton variant="ghost" label={t('flow.cancel')} onPress={() => Alert.alert(t('flow.cancel'), booking.reference, [{ text: t('common.back'), style: 'cancel' }, { text: t('flow.cancel'), style: 'destructive', onPress: () => cancelBooking(booking.id) }])} /> : null}</View>)}
    <Copy muted>{t('flow.local')}</Copy>
  </Page>;
}
