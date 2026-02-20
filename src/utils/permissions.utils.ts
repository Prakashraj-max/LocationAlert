import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Platform, PermissionsAndroid } from 'react-native';

export interface PermissionStatus {
  locationForeground: boolean;
  locationBackground: boolean;
  notifications: boolean;
  phoneCall: boolean;
}

export async function checkAllPermissions(): Promise<PermissionStatus> {
  const foreground = await Location.getForegroundPermissionsAsync();
  const background = await Location.getBackgroundPermissionsAsync();
  const notification = await Notifications.getPermissionsAsync();

  let phoneCall = false;
  if (Platform.OS === 'android') {
    phoneCall = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.CALL_PHONE,
    );
  }

  return {
    locationForeground: foreground.status === 'granted',
    locationBackground: background.status === 'granted',
    notifications: notification.status === 'granted',
    phoneCall,
  };
}

export async function requestPhoneCallPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.CALL_PHONE,
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
}
