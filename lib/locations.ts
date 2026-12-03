export interface GeoPoint {
  lat: number;
  lng: number;
}

export const LUCKNOW_AREA_COORDS: Record<string, GeoPoint> = {
  Hazratganj: { lat: 26.8476, lng: 80.9465 },
  "Gomti Nagar": { lat: 26.8548, lng: 80.9995 },
  Chowk: { lat: 26.8677, lng: 80.9102 },
  Aliganj: { lat: 26.8932, lng: 80.9468 },
  "Indira Nagar": { lat: 26.8805, lng: 80.9868 },
  Alambagh: { lat: 26.8091, lng: 80.8975 },
  Rajajipuram: { lat: 26.8367, lng: 80.8867 },
  Mahanagar: { lat: 26.8781, lng: 80.9518 },
};

export function getAreaCoordinates(area?: string | null): GeoPoint {
  if (!area) return LUCKNOW_AREA_COORDS.Hazratganj;
  const match = Object.keys(LUCKNOW_AREA_COORDS).find(
    (k) => k.toLowerCase() === area.trim().toLowerCase()
  );
  return match ? LUCKNOW_AREA_COORDS[match] : LUCKNOW_AREA_COORDS.Hazratganj;
}

export function findClosestAreaName(lat: number, lng: number): string {
  let closest = "Hazratganj";
  let minDist = Infinity;
  for (const [name, coords] of Object.entries(LUCKNOW_AREA_COORDS)) {
    const d = getDistanceKm(lat, lng, coords.lat, coords.lng);
    if (d < minDist) {
      minDist = d;
      closest = name;
    }
  }
  return closest;
}

export function getDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export function getGoogleMapsDirectionsUrl(
  destLat: number,
  destLng: number,
  originLat?: number | null,
  originLng?: number | null
): string {
  const destination = `${destLat},${destLng}`;
  if (
    typeof originLat === "number" &&
    typeof originLng === "number" &&
    !Number.isNaN(originLat) &&
    !Number.isNaN(originLng)
  ) {
    return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destination}&travelmode=driving`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`;
}
