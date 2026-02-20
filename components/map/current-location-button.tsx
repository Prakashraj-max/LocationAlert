import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/use-color-scheme';

interface CurrentLocationButtonProps {
  onPress: () => void;
}

export default function CurrentLocationButton({
  onPress,
}: CurrentLocationButtonProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const iconColor = isDark ? '#ECEDEE' : '#11181C';
  const shadowColor = isDark ? '#000000' : '#000000';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor,
          shadowColor,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityLabel="Center on current location"
      accessibilityRole="button"
    >
      <Ionicons name="navigate" size={24} color={iconColor} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    bottom: 32,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
});
