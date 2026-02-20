import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useColorScheme,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MapView, { PROVIDER_GOOGLE, Marker, Circle } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

import { useLocationStore } from '@/src/stores/location.store';
import { updateLocation } from '@/src/services/firestore.service';
import { reverseGeocode } from '@/src/services/location.service';
import { RADIUS_OPTIONS } from '@/constants/radius-options';
import { Coordinates } from '@/src/types';

export default function EditLocationScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const mapRef = useRef<MapView>(null);
  const { locations } = useLocationStore();

  const location = locations.find((l) => l.id === id);

  const [name, setName] = useState(location?.name ?? '');
  const [address, setAddress] = useState(location?.address ?? '');
  const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(
    location?.coordinates ?? null,
  );
  const [radius, setRadius] = useState(location?.defaultRadius ?? 500);
  const [saving, setSaving] = useState(false);

  if (!location) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={isDark ? styles.textDark : undefined}>
          Location not found
        </Text>
      </View>
    );
  }

  const handleMapPress = async (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setSelectedCoords({ latitude, longitude });
    const addr = await reverseGeocode(latitude, longitude);
    setAddress(addr);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a location name.');
      return;
    }
    if (!selectedCoords) return;

    setSaving(true);
    try {
      await updateLocation(id!, {
        name: name.trim(),
        address,
        coordinates: selectedCoords,
        defaultRadius: radius,
      });
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update location.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={[styles.scroll, isDark && styles.scrollDark]}>
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              ...(selectedCoords ?? { latitude: 0, longitude: 0 }),
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            onPress={handleMapPress}
            showsUserLocation
          >
            {selectedCoords && (
              <>
                <Marker coordinate={selectedCoords} />
                <Circle
                  center={selectedCoords}
                  radius={radius}
                  fillColor="rgba(10, 126, 164, 0.15)"
                  strokeColor="rgba(10, 126, 164, 0.5)"
                  strokeWidth={2}
                />
              </>
            )}
          </MapView>
        </View>

        <View style={styles.form}>
          <Text style={[styles.label, isDark && styles.textDark]}>
            Location Name
          </Text>
          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            value={name}
            onChangeText={setName}
            placeholder="Location name"
            placeholderTextColor="#9BA1A6"
          />

          {address ? (
            <View style={styles.addressRow}>
              <Ionicons name="location-outline" size={16} color="#687076" />
              <Text style={[styles.addressText, isDark && styles.subTextDark]}>
                {address}
              </Text>
            </View>
          ) : null}

          <Text style={[styles.label, isDark && styles.textDark]}>
            Default Radius
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {RADIUS_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.radiusChip,
                  radius === option.value && styles.radiusChipActive,
                ]}
                onPress={() => setRadius(option.value)}
              >
                <Text
                  style={[
                    styles.radiusChipText,
                    radius === option.value && styles.radiusChipTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Update Location</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
  scroll: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollDark: { backgroundColor: '#151718' },
  mapContainer: { height: 300 },
  map: { flex: 1 },
  form: { padding: 16 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#11181C',
    marginBottom: 8,
    marginTop: 16,
  },
  textDark: { color: '#ECEDEE' },
  subTextDark: { color: '#9BA1A6' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#11181C',
  },
  inputDark: {
    backgroundColor: '#1c1c1e',
    borderColor: '#2c2c2e',
    color: '#ECEDEE',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  addressText: { fontSize: 13, color: '#687076', flex: 1 },
  radiusChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    marginRight: 8,
    backgroundColor: '#fff',
  },
  radiusChipActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  radiusChipText: { fontSize: 14, color: '#687076' },
  radiusChipTextActive: { color: '#fff', fontWeight: '600' },
  saveButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonDisabled: { opacity: 0.7 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
