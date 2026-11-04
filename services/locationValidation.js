export const SERVICE_CENTER = {
  latitude: 10.9602,
  longitude: 79.3845,
};

export const SERVICE_RADIUS_KM = 20;

const SERVICE_AREA_KEYWORDS = [
  'kumbakonam',
  'thanjavur',
  'swamimalai',
  'darasuram',
  'airavatapuram',
  'panayur',
  'kizhanur',
];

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

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export function validateServiceArea({ address = '', latitude, longitude }) {
  if (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    !Number.isNaN(latitude) &&
    !Number.isNaN(longitude)
  ) {
    const distanceKm = calculateDistanceKm(SERVICE_CENTER, {
      latitude,
      longitude,
    });

    return {
      isValid: distanceKm <= SERVICE_RADIUS_KM,
      distanceKm: Number(distanceKm.toFixed(1)),
      source: 'gps',
    };
  }

  const normalizedAddress = address.trim().toLowerCase();
  const isKnownServiceArea = SERVICE_AREA_KEYWORDS.some((keyword) =>
    normalizedAddress.includes(keyword),
  );

  return {
    isValid: isKnownServiceArea,
    distanceKm: isKnownServiceArea ? 8 : null,
    source: 'address',
  };
}
