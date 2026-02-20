import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  requestForegroundPermission,
  requestBackgroundPermission,
} from '@/src/services/location.service';
import { requestNotificationPermission } from '@/src/services/notification.service';
import { requestPhoneCallPermission, checkAllPermissions, PermissionStatus } from '@/src/utils/permissions.utils';

export default function PermissionsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [permissions, setPermissions] = useState<PermissionStatus>({
    locationForeground: false,
    locationBackground: false,
    notifications: false,
    phoneCall: false,
  });

  useEffect(() => {
    checkAllPermissions().then(setPermissions);
  }, []);

  const refreshPermissions = async () => {
    setPermissions(await checkAllPermissions());
  };

  const permissionItems = [
    {
      key: 'locationForeground',
      icon: 'location',
      title: 'Location Access',
      description:
        'Required to show your position on the map and detect when you approach saved locations.',
      granted: permissions.locationForeground,
      onRequest: async () => {
        await requestForegroundPermission();
        refreshPermissions();
      },
    },
    {
      key: 'locationBackground',
      icon: 'navigate',
      title: 'Background Location',
      description:
        'Required to monitor your saved locations and trigger alerts even when the app is closed or in the background.',
      granted: permissions.locationBackground,
      onRequest: async () => {
        await requestBackgroundPermission();
        refreshPermissions();
      },
    },
    {
      key: 'notifications',
      icon: 'notifications',
      title: 'Notifications',
      description:
        'Required to send you alerts when you enter or leave a saved location.',
      granted: permissions.notifications,
      onRequest: async () => {
        await requestNotificationPermission();
        refreshPermissions();
      },
    },
    {
      key: 'phoneCall',
      icon: 'call',
      title: 'Phone Calls',
      description:
        'Required to automatically initiate calls when location alerts trigger.',
      granted: permissions.phoneCall,
      onRequest: async () => {
        await requestPhoneCallPermission();
        refreshPermissions();
      },
    },
  ];

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <Text style={[styles.title, isDark && styles.textDark]}>
        App Permissions
      </Text>
      <Text style={[styles.subtitle, isDark && styles.subTextDark]}>
        Location Alert needs these permissions to work properly.
      </Text>

      {permissionItems.map((item) => (
        <View
          key={item.key}
          style={[styles.card, isDark && styles.cardDark]}
        >
          <View style={styles.cardHeader}>
            <Ionicons
              name={item.icon as any}
              size={24}
              color="#0a7ea4"
            />
            <View style={styles.cardText}>
              <Text style={[styles.cardTitle, isDark && styles.textDark]}>
                {item.title}
              </Text>
              <Text style={[styles.cardDescription, isDark && styles.subTextDark]}>
                {item.description}
              </Text>
            </View>
          </View>
          {item.granted ? (
            <View style={styles.grantedBadge}>
              <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
              <Text style={styles.grantedText}>Granted</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.grantButton} onPress={item.onRequest}>
              <Text style={styles.grantButtonText}>Grant Permission</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      <TouchableOpacity
        style={styles.doneButton}
        onPress={() => router.back()}
      >
        <Text style={styles.doneButtonText}>Done</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  containerDark: { backgroundColor: '#151718' },
  title: { fontSize: 24, fontWeight: '700', color: '#11181C', marginTop: 16 },
  textDark: { color: '#ECEDEE' },
  subtitle: { fontSize: 15, color: '#687076', marginTop: 8, marginBottom: 24 },
  subTextDark: { color: '#9BA1A6' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardDark: { backgroundColor: '#1c1c1e' },
  cardHeader: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#11181C' },
  cardDescription: { fontSize: 13, color: '#687076', marginTop: 4 },
  grantedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  grantedText: { fontSize: 14, color: '#22c55e', fontWeight: '500' },
  grantButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  grantButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  doneButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  doneButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
