export interface GeocodedAddress {
  displayName: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
}

/**
 * Free OpenStreetMap Nominatim geocoding (zero credit card / no Google Maps billing required).
 */
export async function searchAddresses(query: string): Promise<GeocodedAddress[]> {
  if (query.trim().length < 3) return [];
  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=5&q=${encodeURIComponent(
    query.trim()
  )}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'AquaNovaWaterPurifierApp/1.0',
      Accept: 'application/json',
    },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as Array<{
    display_name: string;
    lat: string;
    lon: string;
    address?: Record<string, string>;
  }>;

  return data.map((item) => {
    const a = item.address || {};
    const city = a.city || a.town || a.village || a.state_district || 'Bengaluru';
    const state = a.state || 'Karnataka';
    const pincode = a.postcode || '560001';
    const road = [a.house_number, a.road, a.suburb || a.neighbourhood].filter(Boolean).join(', ');
    return {
      displayName: item.display_name,
      line1: road || item.display_name.split(',').slice(0, 2).join(', '),
      city,
      state,
      pincode,
      lat: Number(item.lat),
      lng: Number(item.lon),
    };
  });
}

/**
 * Free static map preview URL via Geoapify (if key supplied) or OpenStreetMap tile link.
 */
export function getMapPreviewUrl(lat: number, lng: number): string | null {
  const key = process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY;
  if (!key) return null;
  return `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=600&height=260&center=lonlat:${lng},${lat}&zoom=14&marker=lonlat:${lng},${lat};color:%230284c7;size:large&apiKey=${key}`;
}
