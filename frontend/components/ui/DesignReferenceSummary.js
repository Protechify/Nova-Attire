import { Image, ScrollView, StyleSheet, View } from 'react-native';
import Text from './AppText';
import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';

export default function DesignReferenceSummary({ design }) {
  const t = useT();
  const photos = design.customPhotos?.length ? design.customPhotos : design.customPhoto ? [design.customPhoto] : [];
  if (!design.customDesign && !photos.length && !design.customDescription) return null;
  return <View style={styles.panel}>
    <Text style={styles.title}>{t('custom.title')}</Text>
    {photos.length > 0 && <ScrollView horizontal contentContainerStyle={styles.photos}>{photos.map((uri, index) => <Image key={uri} source={{ uri }} style={styles.photo} resizeMode="contain" accessibilityLabel={t('custom.referenceNumber', { number: index + 1 })} />)}</ScrollView>}
    {design.customDescription ? <Text style={styles.copy}>{design.customDescription}</Text> : null}
    <Text style={styles.copy}>{t('custom.quantity')}: {design.customQuantity || 1}</Text>
    <Text style={styles.copy}>{t('custom.quoteNote')}</Text>
  </View>;
}
const styles = StyleSheet.create({
  panel: { padding: 16, borderRadius: 16, backgroundColor: colors.tileTint, borderWidth: 1, borderColor: colors.gold, gap: 10, marginVertical: 12 },
  title: { color: colors.primaryDeep, fontWeight: '700', fontSize: 17 }, copy: { color: colors.text, fontSize: 14, lineHeight: 22 },
  photos: { gap: 10 }, photo: { width: 130, height: 160, borderRadius: 10, backgroundColor: colors.surface },
});
