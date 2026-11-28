export const SERVICE_CENTER = {
  // Patteswaram village pin (OSM node 10683455049), until an exact shop pin is supplied.
  latitude: 10.92503,
  longitude: 79.34468,
};

export const SERVICE_CENTER_NAME = 'Patteswaram';
export const SERVICE_RADIUS_KM = 20;

export function hasValidCoordinates({ latitude, longitude } = {}) {
  return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

export function calculateDistanceKm(start, end) {
  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(end.latitude - start.latitude);
  const longitudeDelta = toRadians(end.longitude - start.longitude);
  const startLatitude = toRadians(start.latitude);
  const endLatitude = toRadians(end.latitude);

  const a =
    Math.sin(latitudeDelta / 2) * Math.sin(latitudeDelta / 2) +
    Math.cos(startLatitude) *
      Math.cos(endLatitude) *
      Math.sin(longitudeDelta / 2) *
      Math.sin(longitudeDelta / 2);

  const bounded = Math.min(1, Math.max(0, a));
  const c = 2 * Math.atan2(Math.sqrt(bounded), Math.sqrt(1 - bounded));
  return earthRadiusKm * c;
}

export function validateServiceArea({ latitude, longitude } = {}) {
  if (hasValidCoordinates({ latitude, longitude })) {
    const distanceKm = calculateDistanceKm(SERVICE_CENTER, {
      latitude,
      longitude,
    });

    return {
      isValid: distanceKm <= SERVICE_RADIUS_KM + 1e-9,
      distanceKm: Number(distanceKm.toFixed(1)),
      source: 'gps',
    };
  }

  return {
    isValid: false,
    distanceKm: null,
    source: 'missing',
  };
}
