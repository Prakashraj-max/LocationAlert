import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { Ionicons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Coordinates } from '@/src/types';

interface LocationResult {
  coordinates: Coordinates;
  address: string;
  name: string;
}

interface SearchBarProps {
  onLocationSelected: (result: LocationResult) => void;
}

export default function SearchBar({ onLocationSelected }: SearchBarProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const textColor = isDark ? '#ECEDEE' : '#11181C';
  const placeholderColor = isDark ? '#9BA1A6' : '#687076';
  const borderColor = isDark ? '#2C2C2E' : '#E5E5EA';

  return (
    <View style={styles.container}>
      <GooglePlacesAutocomplete
        placeholder="Search for a location..."
        fetchDetails={true}
        onPress={(data, details = null) => {
          if (details?.geometry?.location) {
            onLocationSelected({
              coordinates: {
                latitude: details.geometry.location.lat,
                longitude: details.geometry.location.lng,
              },
              address: data.description,
              name: details.name ?? data.structured_formatting?.main_text ?? '',
            });
          }
        }}
        query={{
          key: 'YOUR_GOOGLE_MAPS_API_KEY',
          language: 'en',
        }}
        renderLeftButton={() => (
          <View style={styles.searchIconContainer}>
            <Ionicons
              name="search"
              size={20}
              color={placeholderColor}
            />
          </View>
        )}
        styles={{
          container: {
            flex: 0,
          },
          textInputContainer: {
            backgroundColor: 'transparent',
          },
          textInput: {
            height: 44,
            fontSize: 16,
            backgroundColor,
            color: textColor,
            borderRadius: 12,
            borderWidth: 1,
            borderColor,
            paddingLeft: 40,
            paddingRight: 12,
          },
          listView: {
            backgroundColor,
            borderRadius: 12,
            marginTop: 4,
            borderWidth: 1,
            borderColor,
            overflow: 'hidden',
          },
          row: {
            backgroundColor,
            paddingVertical: 12,
            paddingHorizontal: 16,
          },
          separator: {
            height: StyleSheet.hairlineWidth,
            backgroundColor: borderColor,
          },
          description: {
            color: textColor,
            fontSize: 14,
          },
          poweredContainer: {
            backgroundColor,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: borderColor,
          },
        }}
        enablePoweredByContainer={true}
        debounce={300}
        minLength={2}
        nearbyPlacesAPI="GooglePlacesSearch"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 10,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  searchIconContainer: {
    position: 'absolute',
    left: 12,
    top: 12,
    zIndex: 1,
  },
});
