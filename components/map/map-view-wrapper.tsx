import React, { useRef, useCallback } from 'react';
import { StyleSheet } from 'react-native';
import MapView, {
  PROVIDER_GOOGLE,
  MapPressEvent,
  Region,
} from 'react-native-maps';

import { Coordinates, SavedLocation } from '@/src/types';
import { DEFAULT_MAP_REGION } from '@/src/config/constants';

interface MapViewWrapperProps {
  initialRegion?: Region;
  locations?: SavedLocation[];
  selectedLocationId?: string | null;
  onLocationSelect?: (coordinates: Coordinates) => void;
  onMarkerPress?: (locationId: string) => void;
  showUserLocation?: boolean;
  children?: React.ReactNode;
}

export default function MapViewWrapper({
  initialRegion = DEFAULT_MAP_REGION,
  locations = [],
  selectedLocationId = null,
  onLocationSelect,
  onMarkerPress,
  showUserLocation = true,
  children,
}: MapViewWrapperProps) {
  const mapRef = useRef<MapView>(null);

  const handleMapPress = useCallback(
    (event: MapPressEvent) => {
      const { coordinate } = event.nativeEvent;
      if (onLocationSelect) {
        onLocationSelect({
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
        });
      }
    },
    [onLocationSelect]
  );

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      provider={PROVIDER_GOOGLE}
      initialRegion={initialRegion}
      showsUserLocation={showUserLocation}
      showsMyLocationButton={false}
      showsCompass={true}
      showsScale={true}
      onPress={handleMapPress}
    >
      {children}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
