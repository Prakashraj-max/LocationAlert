import { Platform, Linking } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';

export async function initiateCall(
  phoneNumber: string,
  direct: boolean = false,
): Promise<void> {
  const cleanNumber = phoneNumber.replace(/[^\d+]/g, '');

  if (Platform.OS === 'android' && direct) {
    // Direct call on Android (requires CALL_PHONE permission)
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.CALL,
        { data: `tel:${cleanNumber}` },
      );
    } catch {
      // Fallback to dialer if permission denied
      await Linking.openURL(`tel:${cleanNumber}`);
    }
  } else {
    // Open dialer (iOS always shows confirmation, Android opens dialer)
    await Linking.openURL(`tel:${cleanNumber}`);
  }
}

export async function openDialer(phoneNumber: string): Promise<void> {
  const cleanNumber = phoneNumber.replace(/[^\d+]/g, '');
  await Linking.openURL(`tel:${cleanNumber}`);
}
