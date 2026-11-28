import { SERVICE_CENTER } from './locationValidation';

const PHOTON_SEARCH_URL = 'https://photon.komoot.io/api/';
const PHOTON_REVERSE_URL = 'https://photon.komoot.io/reverse';

function formatPhotonAddress(properties = {}) {
  const parts = [
    properties.name,
    properties.housenumber && properties.street
      ? `${properties.housenumber} ${properties.street}`
      : properties.street,
    properties.locality,
    properties.district,
    properties.city,
    properties.state,
    properties.postcode,
    properties.country,
  ].filter(Boolean);

  return Array.from(new Set(parts)).join(', ');
}

export async function searchAddresses(query, options = {}) {
  const normalizedQuery = String(query || '').trim();

  if (normalizedQuery.length < 3) {
    return [];
  }

  const params = new URLSearchParams({
    q: normalizedQuery,
    limit: '5',
    lat: String(SERVICE_CENTER.latitude),
    lon: String(SERVICE_CENTER.longitude),
    zoom: '12',
    countrycode: 'IN',
  });

  const response = await fetch(`${PHOTON_SEARCH_URL}?${params.toString()}`, {
    headers: {
      Accept: 'application/json',
    },
    signal: options.signal,
  });

  if (!response.ok) {
    throw new Error('Address search failed');
  }

  const data = await response.json();

  return (data.features || []).map((feature, index) => {
    const coordinates = feature.geometry?.coordinates || [];
    const properties = feature.properties || {};

    return {
      id:
        `${properties.osm_type || 'place'}-${properties.osm_id || index}-${index}`,
      name: properties.name || formatPhotonAddress(properties),
      address: formatPhotonAddress(properties),
      latitude: Number(coordinates[1]),
      longitude: Number(coordinates[0]),
    };
  });
}

export async function reverseGeocode(latitude, longitude) {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    radius: '1',
    limit: '1',
    countrycode: 'IN',
  });

  const response = await fetch(`${PHOTON_REVERSE_URL}?${params.toString()}`, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    return '';
  }

  const data = await response.json();
  const feature = data.features?.[0];

  if (!feature) {
    return '';
  }

  return formatPhotonAddress(feature.properties || {});
}
