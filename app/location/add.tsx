import React, { useState, useRef, useEffect } from 'react';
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

import { addLocation } from '@/src/services/firestore.service';
import { reverseGeocode } from '@/src/services/location.service';
import { RADIUS_OPTIONS, DEFAULT_RADIUS } from '@/constants/radius-options';
import { DEFAULT_MAP_REGION } from '@/src/config/constants';
import { Coordinates } from '@/src/types';

export default function AddLocationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ lat?: string; lng?: string }>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const mapRef = useRef<MapView>(null);

  const initialCoords: Coordinates | null =
    params.lat && params.lng
      ? { latitude: parseFloat(params.lat), longitude: parseFloat(params.lng) }
      : null;

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(
    initialCoords,
  );
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialCoords) {
      reverseGeocode(initialCoords.latitude, initialCoords.longitude).then(
        setAddress,
      );
    }
  }, []);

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
    if (!selectedCoords) {
      Alert.alert('Error', 'Please select a location on the map.');
      return;
    }

    setSaving(true);
    try {
      await addLocation({
        name: name.trim(),
        address,
        coordinates: selectedCoords,
        defaultRadius: radius,
        isActive: true,
      });
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save location.');
    } finally {
      setSaving(false);
    }
  };

  const mapRegion = initialCoords
    ? { ...initialCoords, latitudeDelta: 0.01, longitudeDelta: 0.01 }
    : DEFAULT_MAP_REGION;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={[styles.scroll, isDark && styles.scrollDark]}>
        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={mapRegion}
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
          <View style={styles.mapOverlay}>
            <Text style={styles.mapHint}>Tap on the map to select location</Text>
          </View>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Location Name */}
          <Text style={[styles.label, isDark && styles.textDark]}>
            Location Name
          </Text>
          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            placeholder="e.g., Office, Home, Gym"
            placeholderTextColor="#9BA1A6"
            value={name}
            onChangeText={setName}
          />

          {/* Address */}
          {address ? (
            <View style={styles.addressRow}>
              <Ionicons name="location-outline" size={16} color="#687076" />
              <Text style={[styles.addressText, isDark && styles.subTextDark]}>
                {address}
              </Text>
            </View>
          ) : null}

          {/* Radius Picker */}
          <Text style={[styles.label, isDark && styles.textDark]}>
            Default Radius
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.radiusRow}
          >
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

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Save Location</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollDark: { backgroundColor: '#151718' },
  mapContainer: { height: 300, position: 'relative' },
  map: { flex: 1 },
  mapOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 8,
    padding: 8,
  },
  mapHint: { color: '#fff', fontSize: 13, textAlign: 'center' },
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
  radiusRow: { marginTop: 4 },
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
