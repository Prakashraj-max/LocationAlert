import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Switch,
  TouchableOpacity,
  Alert as RNAlert,
  useColorScheme,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useSettingsStore } from '@/src/stores/settings.store';
import { useAuthStore } from '@/src/stores/auth.store';
import { signOut } from '@/src/services/auth.service';
import {
  startBackgroundTracking,
  stopBackgroundTracking,
  isBackgroundTrackingActive,
} from '@/src/services/background-task.service';
import {
  requestBackgroundPermission,
  requestForegroundPermission,
} from '@/src/services/location.service';
import { requestNotificationPermission } from '@/src/services/notification.service';
import { requestPhoneCallPermission, checkAllPermissions, PermissionStatus } from '@/src/utils/permissions.utils';
import { ThemeMode } from '@/src/types';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { user, reset } = useAuthStore();
  const {
    theme,
    trackingEnabled,
    soundEnabled,
    vibrationEnabled,
    notificationsEnabled,
    setTheme,
    setTrackingEnabled,
    setSoundEnabled,
    setVibrationEnabled,
    setNotificationsEnabled,
  } = useSettingsStore();
  const [permissions, setPermissions] = useState<PermissionStatus>({
    locationForeground: false,
    locationBackground: false,
    notifications: false,
    phoneCall: false,
  });

  useEffect(() => {
    checkAllPermissions().then(setPermissions);
  }, []);

  const handleTrackingToggle = async (value: boolean) => {
    if (value) {
      const fgGranted = await requestForegroundPermission();
      if (!fgGranted) {
        RNAlert.alert('Permission Required', 'Location permission is needed for tracking.');
        return;
      }
      const bgGranted = await requestBackgroundPermission();
      if (!bgGranted) {
        RNAlert.alert('Permission Required', 'Background location is needed for alerts to work when the app is closed.');
        return;
      }
      const started = await startBackgroundTracking();
      if (started) {
        setTrackingEnabled(true);
      }
    } else {
      await stopBackgroundTracking();
      setTrackingEnabled(false);
    }
  };

  const handleLogout = () => {
    RNAlert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await stopBackgroundTracking();
          setTrackingEnabled(false);
          await signOut();
          reset();
        },
      },
    ]);
  };

  const themeOptions: { label: string; value: ThemeMode }[] = [
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
    { label: 'System', value: 'system' },
  ];

  const SettingRow = ({
    label,
    description,
    value,
    onValueChange,
  }: {
    label: string;
    description?: string;
    value: boolean;
    onValueChange: (v: boolean) => void;
  }) => (
    <View style={[styles.row, isDark && styles.rowDark]}>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, isDark && styles.textDark]}>
          {label}
        </Text>
        {description && (
          <Text style={[styles.rowDescription, isDark && styles.subTextDark]}>
            {description}
          </Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#ccc', true: '#0a7ea4' }}
      />
    </View>
  );

  const PermissionRow = ({
    label,
    granted,
    onRequest,
  }: {
    label: string;
    granted: boolean;
    onRequest: () => void;
  }) => (
    <View style={[styles.row, isDark && styles.rowDark]}>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, isDark && styles.textDark]}>
          {label}
        </Text>
      </View>
      {granted ? (
        <View style={styles.grantedBadge}>
          <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
          <Text style={styles.grantedText}>Granted</Text>
        </View>
      ) : (
        <TouchableOpacity style={styles.grantButton} onPress={onRequest}>
          <Text style={styles.grantButtonText}>Grant</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      contentContainerStyle={styles.content}
    >
      {/* User Info */}
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.displayName?.charAt(0)?.toUpperCase() ?? 'U'}
            </Text>
          </View>
          <View>
            <Text style={[styles.userName, isDark && styles.textDark]}>
              {user?.displayName ?? 'User'}
            </Text>
            <Text style={[styles.userEmail, isDark && styles.subTextDark]}>
              {user?.email}
            </Text>
          </View>
        </View>
      </View>

      {/* Tracking */}
      <Text style={[styles.sectionTitle, isDark && styles.subTextDark]}>
        TRACKING
      </Text>
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <SettingRow
          label="Background Tracking"
          description="Track your location to trigger alerts"
          value={trackingEnabled}
          onValueChange={handleTrackingToggle}
        />
      </View>

      {/* Notifications */}
      <Text style={[styles.sectionTitle, isDark && styles.subTextDark]}>
        NOTIFICATIONS
      </Text>
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <SettingRow
          label="Sound"
          value={soundEnabled}
          onValueChange={setSoundEnabled}
        />
        <View style={styles.separator} />
        <SettingRow
          label="Vibration"
          value={vibrationEnabled}
          onValueChange={setVibrationEnabled}
        />
      </View>

      {/* Theme */}
      <Text style={[styles.sectionTitle, isDark && styles.subTextDark]}>
        APPEARANCE
      </Text>
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <View style={styles.themeRow}>
          {themeOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.themeOption,
                theme === option.value && styles.themeOptionActive,
              ]}
              onPress={() => setTheme(option.value)}
            >
              <Text
                style={[
                  styles.themeOptionText,
                  theme === option.value && styles.themeOptionTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Permissions */}
      <Text style={[styles.sectionTitle, isDark && styles.subTextDark]}>
        PERMISSIONS
      </Text>
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <PermissionRow
          label="Location (Foreground)"
          granted={permissions.locationForeground}
          onRequest={async () => {
            await requestForegroundPermission();
            setPermissions(await checkAllPermissions());
          }}
        />
        <View style={styles.separator} />
        <PermissionRow
          label="Location (Background)"
          granted={permissions.locationBackground}
          onRequest={async () => {
            await requestBackgroundPermission();
            setPermissions(await checkAllPermissions());
          }}
        />
        <View style={styles.separator} />
        <PermissionRow
          label="Notifications"
          granted={permissions.notifications}
          onRequest={async () => {
            await requestNotificationPermission();
            setPermissions(await checkAllPermissions());
          }}
        />
        <View style={styles.separator} />
        <PermissionRow
          label="Phone Calls"
          granted={permissions.phoneCall}
          onRequest={async () => {
            await requestPhoneCallPermission();
            setPermissions(await checkAllPermissions());
          }}
        />
      </View>

      {/* Account */}
      <Text style={[styles.sectionTitle, isDark && styles.subTextDark]}>
        ACCOUNT
      </Text>
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <TouchableOpacity style={styles.row} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
          <Ionicons name="log-out-outline" size={20} color="#dc3545" />
        </TouchableOpacity>
      </View>

      <Text style={[styles.version, isDark && styles.subTextDark]}>
        Location Alert v1.0.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  containerDark: { backgroundColor: '#151718' },
  content: { padding: 16, paddingBottom: 40 },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
  },
  sectionDark: { backgroundColor: '#1c1c1e' },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#687076',
    marginTop: 16,
    marginBottom: 8,
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  rowDark: {},
  rowText: { flex: 1, marginRight: 12 },
  rowLabel: { fontSize: 16, color: '#11181C' },
  textDark: { color: '#ECEDEE' },
  rowDescription: { fontSize: 13, color: '#687076', marginTop: 2 },
  subTextDark: { color: '#9BA1A6' },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#e5e5e5',
    marginLeft: 16,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0a7ea4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  userName: { fontSize: 18, fontWeight: '600', color: '#11181C' },
  userEmail: { fontSize: 14, color: '#687076', marginTop: 2 },
  themeRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  themeOption: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    alignItems: 'center',
  },
  themeOptionActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  themeOptionText: { fontSize: 14, color: '#687076' },
  themeOptionTextActive: { color: '#fff', fontWeight: '600' },
  grantedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  grantedText: { fontSize: 13, color: '#22c55e' },
  grantButton: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  grantButtonText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  logoutText: { fontSize: 16, color: '#dc3545', fontWeight: '500' },
  version: {
    textAlign: 'center',
    fontSize: 13,
    color: '#687076',
    marginTop: 24,
  },
});
