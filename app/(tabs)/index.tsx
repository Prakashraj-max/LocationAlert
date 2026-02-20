import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  useColorScheme,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import * as Location from 'expo-location';

import { SearchBar } from '@/components/map/search-bar';
import { LocationMarker } from '@/components/map/location-marker';
import { RadiusCircle } from '@/components/map/radius-circle';
import { useLocationStore } from '@/src/stores/location.store';
import { useTrackingStore } from '@/src/stores/tracking.store';
import { DEFAULT_MAP_REGION } from '@/src/config/constants';
import { Coordinates } from '@/src/types';

export default function MapScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const mapRef = useRef<MapView>(null);
  const { locations } = useLocationStore();
  const { setPosition } = useTrackingStore();
  const [region, setRegion] = useState<Region>(DEFAULT_MAP_REGION);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Location permission is needed to show your position on the map.',
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setUserLocation(coords);
      setPosition(coords);
      setRegion({
        ...coords,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    })();
  }, []);

  const handleMapLongPress = (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    router.push({
      pathname: '/location/add',
      params: { lat: latitude.toString(), lng: longitude.toString() },
    });
  };

  const handleLocationSearch = (result: {
    coordinates: Coordinates;
    address: string;
    name: string;
  }) => {
    const newRegion = {
      ...result.coordinates,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
    setRegion(newRegion);
    mapRef.current?.animateToRegion(newRegion, 500);
  };

  const goToCurrentLocation = async () => {
    if (userLocation) {
      const newRegion = {
        ...userLocation,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      mapRef.current?.animateToRegion(newRegion, 500);
    }
  };

  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        onRegionChangeComplete={setRegion}
        showsUserLocation
        showsMyLocationButton={false}
        onLongPress={handleMapLongPress}
        userInterfaceStyle={isDark ? 'dark' : 'light'}
      >
        {locations.map((loc) => (
          <React.Fragment key={loc.id}>
            <LocationMarker
              coordinate={loc.coordinates}
              title={loc.name}
              isSelected={false}
              onPress={() =>
                router.push({
                  pathname: '/location/[id]',
                  params: { id: loc.id },
                })
              }
            />
            <RadiusCircle
              center={loc.coordinates}
              radius={loc.defaultRadius}
              isActive={loc.isActive}
            />
          </React.Fragment>
        ))}
      </MapView>

      <SearchBar onLocationSelected={handleLocationSearch} />

      {/* Current location FAB */}
      <TouchableOpacity
        style={[styles.fab, styles.locationFab, isDark && styles.fabDark]}
        onPress={goToCurrentLocation}
      >
        <Ionicons
          name="navigate"
          size={24}
          color={isDark ? '#fff' : '#0a7ea4'}
        />
      </TouchableOpacity>

      {/* Add location FAB */}
      <TouchableOpacity
        style={[styles.fab, styles.addFab]}
        onPress={() => router.push('/location/add')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Create alert FAB */}
      <TouchableOpacity
        style={[styles.fab, styles.alertFab]}
        onPress={() => router.push('/alert/create')}
      >
        <Ionicons name="notifications-outline" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabDark: {
    backgroundColor: '#2c2c2e',
  },
  locationFab: {
    right: 16,
    bottom: 220,
    backgroundColor: '#fff',
  },
  addFab: {
    right: 16,
    bottom: 150,
    backgroundColor: '#0a7ea4',
  },
  alertFab: {
    right: 16,
    bottom: 80,
    backgroundColor: '#f59e0b',
  },
});
