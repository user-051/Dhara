import { PanchayatItem, DistrictItem, BlockItem } from '../types';

export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearestPanchayat(
  lat: number,
  lon: number,
  panchayats: PanchayatItem[]
): { panchayat: PanchayatItem; distanceKm: number } | null {
  if (!panchayats || panchayats.length === 0) return null;

  let nearest = panchayats[0];
  let minDistance = haversineDistanceKm(lat, lon, nearest.latitude, nearest.longitude);

  for (let i = 1; i < panchayats.length; i++) {
    const p = panchayats[i];
    if (p.latitude && p.longitude) {
      const dist = haversineDistanceKm(lat, lon, p.latitude, p.longitude);
      if (dist < minDistance) {
        minDistance = dist;
        nearest = p;
      }
    }
  }

  return { panchayat: nearest, distanceKm: minDistance };
}
