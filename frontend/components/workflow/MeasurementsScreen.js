import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useT } from '../../constants/i18n';
import { measurementFields } from '../../data/measurementFields';
import { useCustomerStore } from '../../store/customerStore';
import AppButton from '../ui/AppButton';
import PickupMeasurementChoice from '../booking/PickupMeasurementChoice';
import { Choice, Copy, Field, Page, ui } from './WorkflowUI';

export default function MeasurementsScreen() {
  const t = useT(); const params = useLocalSearchParams();
  const measurements = useCustomerStore((s) => s.measurements);
  const save = useCustomerStore((s) => s.saveMeasurement);
  const preferences = useCustomerStore((s) => s.measurementPreferences);
  const setPreference = useCustomerStore((s) => s.setMeasurementPreference);
  const initial = Object.hasOwn(measurementFields, params.garment) ? params.garment : 'shirt';
  const [garment, setGarment] = useState(initial);
  const [unit, setUnit] = useState(measurements[initial]?.unit || 'in');
  const [values, setValues] = useState(measurements[initial]?.values || {});
  const [atPickup, setAtPickup] = useState(preferences[initial] === 'pickup');
  const selectGarment = (key) => { setGarment(key); setUnit(measurements[key]?.unit || 'in'); setValues(measurements[key]?.values || {}); setAtPickup(preferences[key] === 'pickup'); };
  const changeUnit = (next) => {
    if (next === unit) return;
    setValues(Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value && Number.isFinite(Number(value)) ? String(Math.round(Number(value) * (next === 'cm' ? 2.54 : 1 / 2.54) * 100) / 100) : value])));
    setUnit(next);
  };
  const handleSave = () => {
    if (atPickup) {
      setPreference(garment, 'pickup');
      Alert.alert(t('flow.saved'), t('flow.measurementPending'));
      return;
    }
    if (measurementFields[garment].some((key) => !Number.isFinite(Number(values[key])) || Number(values[key]) <= 0)) {
      Alert.alert(t('flow.measurements'), t('flow.invalidMeasurement')); return;
    }
    save(garment, { unit, values }); Alert.alert(t('flow.saved'), t('flow.savedHint'));
  };
  return <Page title={t('flow.measurements')} subtitle={t('flow.measurementsHint')}>
    <View style={ui.row}>{Object.keys(measurementFields).map((key) => <Choice key={key} label={t(`flow.${key}`)} selected={key === garment} onPress={() => selectGarment(key)} />)}</View>
    {!atPickup ? <>
    <Copy>{t('flow.unit')}</Copy><View style={ui.row}><Choice label={t('flow.inches')} selected={unit === 'in'} onPress={() => changeUnit('in')} /><Choice label={t('flow.cm')} selected={unit === 'cm'} onPress={() => changeUnit('cm')} /></View>
    <View style={ui.card}>{measurementFields[garment].map((key) => <Field key={key} label={`${t(`flow.${key}`)} (${unit})`} keyboardType="decimal-pad" value={String(values[key] || '')} onChangeText={(value) => setValues((current) => ({ ...current, [key]: value.replace(',', '.') }))} />)}</View>
    </> : <View style={ui.card}><Copy>{t('flow.measurementPending')}</Copy></View>}
    <PickupMeasurementChoice checked={atPickup} onChange={setAtPickup} />
    <AppButton label={t('common.save')} onPress={handleSave} /><Copy muted>{t('flow.local')}</Copy>
  </Page>;
}
