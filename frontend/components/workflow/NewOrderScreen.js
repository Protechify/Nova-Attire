import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useT } from '../../constants/i18n';
import SwatchCard from '../ui/SwatchCard';
import { Page, ui } from './WorkflowUI';

export default function NewOrderScreen() {
  const router = useRouter(); const t = useT();
  return <Page title={t('flow.newOrder')} subtitle={t('flow.newOrderHint')}>
    <View style={ui.row}>{['men', 'women'].map((key) => <SwatchCard key={key} style={{ width: '47.5%' }} title={t(key === 'men' ? 'flow.shopMen' : 'flow.shopWomen')} eyebrow={t(`home.${key}Subtitle`)} image={key === 'men' ? require('../../assets/images/shirt-men-linen.jpg') : require('../../assets/images/kurti-printed.jpg')} ctaLabel={t('common.select')} a11yLabel={t(key === 'men' ? 'flow.shopMen' : 'flow.shopWomen')} onPress={() => router.push(`/services/${key}`)} />)}</View>
  </Page>;
}
