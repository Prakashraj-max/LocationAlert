import { Coordinates } from '@/src/types';
import {
  HYSTERESIS_PERCENTAGE,
  HYSTERESIS_MIN_METERS,
} from '@/src/config/constants';

const EARTH_RADIUS_METERS = 6_371_000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistance(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);

  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      sinDLon *
      sinDLon;

  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}

export function isInsideRadius(
  userCoord: Coordinates,
  center: Coordinates,
  radiusMeters: number,
): boolean {
  return haversineDistance(userCoord, center) <= radiusMeters;
}

export function getExitThreshold(radiusMeters: number): number {
  const buffer = Math.max(
    radiusMeters * HYSTERESIS_PERCENTAGE,
    HYSTERESIS_MIN_METERS,
  );
  return radiusMeters + buffer;
}

export function isOutsideWithHysteresis(
  userCoord: Coordinates,
  center: Coordinates,
  radiusMeters: number,
): boolean {
  return haversineDistance(userCoord, center) > getExitThreshold(radiusMeters);
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function bearingBetween(a: Coordinates, b: Coordinates): number {
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
}
