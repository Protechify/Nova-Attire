export const MAX_DESIGN_PHOTOS = 5;

export function readCustomDesign(params = {}) {
  const single = (value) => Array.isArray(value) ? value[0] : value;
  let photos = [];
  try {
    const parsed = JSON.parse(single(params.customPhotos) || '[]');
    if (Array.isArray(parsed)) photos = parsed.filter((uri) => typeof uri === 'string' && uri.trim());
  } catch { /* Older bookings may contain only customPhoto. */ }
  const legacy = single(params.customPhoto);
  if (!photos.length && typeof legacy === 'string' && legacy) photos = [legacy];
  photos = [...new Set(photos)].slice(0, MAX_DESIGN_PHOTOS);
  const description = String(single(params.customDescription) || '').trim().slice(0, 2000);
  const rawQuantity = Number(single(params.customQuantity) || 1);
  const quantity = Number.isFinite(rawQuantity) ? Math.max(1, Math.min(99, Math.floor(rawQuantity))) : 1;
  const active = single(params.customDesign) === 'true' || photos.length > 0 || Boolean(description);
  return { customPhotos: photos, customPhoto: photos[0] || '', customDescription: description, customQuantity: quantity, customDesign: active, ...(active ? { pricingStatus: 'pending-quote' } : {}) };
}
