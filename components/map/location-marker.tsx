import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

import { Coordinates } from '@/src/types';

interface LocationMarkerProps {
  coordinate: Coordinates;
  title?: string;
  isSelected?: boolean;
  onPress?: () => void;
}

const PRIMARY_COLOR = '#0a7ea4';
const GRAY_COLOR = '#687076';

export default function LocationMarker({
  coordinate,
  title,
  isSelected = false,
  onPress,
}: LocationMarkerProps) {
  const iconSize = isSelected ? 36 : 28;
  const iconColor = isSelected ? PRIMARY_COLOR : GRAY_COLOR;
  const markerSize = isSelected ? 48 : 38;

  return (
    <Marker
      coordinate={coordinate}
      title={title}
      onPress={onPress}
      tracksViewChanges={false}
    >
      <View
        style={[
          styles.markerContainer,
          {
            width: markerSize,
            height: markerSize,
          },
          isSelected && styles.markerSelected,
        ]}
      >
        <Ionicons name="location" size={iconSize} color={iconColor} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerSelected: {
    transform: [{ scale: 1.1 }],
  },
});
