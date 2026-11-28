import { measurementFields } from '../data/measurementFields';

export function measurementPlan(garment, atPickup, saved) {
  if (atPickup) return { measurements: null, measurementAssistance: true, measurementMode: 'pickup', measurementStatus: 'pending', measurementVisit: 'pickup' };
  const fields = measurementFields[garment] || measurementFields.shirt;
  if (!saved || !['in', 'cm'].includes(saved.unit) || fields.some((key) => !Number.isFinite(Number(saved.values?.[key])) || Number(saved.values[key]) <= 0)) {
    throw Object.assign(new Error('MEASUREMENTS_REQUIRED'), { code: 'MEASUREMENTS_REQUIRED' });
  }
  return { measurements: { ...saved, values: { ...saved.values } }, measurementAssistance: false, measurementMode: 'saved', measurementStatus: 'provided', measurementVisit: null };
}

export function tailoringStatuses(catalogVisit, pendingMeasurements) {
  return [
    'Awaiting shop confirmation',
    ...(catalogVisit ? ['Representative Assigned', 'Catalog Visit Completed', 'Fabric Selected'] : ['Pickup Scheduled', 'Pickup Assigned', 'Cloth Picked Up']),
    ...(pendingMeasurements ? ['Measurements Taken'] : []),
    'Tailoring in Progress', 'Ready for Delivery', 'Out for Delivery', 'Delivered',
  ];
}
