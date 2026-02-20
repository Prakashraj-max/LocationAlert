import * as Location from 'expo-location';
import { Platform } from 'react-native';

export async function requestForegroundPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function requestBackgroundPermission(): Promise<boolean> {
  const { status } = await Location.requestBackgroundPermissionsAsync();
  return status === 'granted';
}

export async function checkLocationPermissions() {
  const foreground = await Location.getForegroundPermissionsAsync();
  const background = await Location.getBackgroundPermissionsAsync();
  return {
    foreground: foreground.status === 'granted',
    background: background.status === 'granted',
  };
}

export async function getCurrentLocation(): Promise<Location.LocationObject> {
  return await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<string> {
  const results = await Location.reverseGeocodeAsync({ latitude, longitude });
  if (results.length > 0) {
    const addr = results[0];
    const parts = [
      addr.name,
      addr.street,
      addr.city,
      addr.region,
      addr.country,
    ].filter(Boolean);
    return parts.join(', ');
  }
  return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
}

export async function isLocationServicesEnabled(): Promise<boolean> {
  return await Location.hasServicesEnabledAsync();
}
