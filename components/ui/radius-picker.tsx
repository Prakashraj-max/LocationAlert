import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

import { RADIUS_OPTIONS } from '@/constants/radius-options';

export type RadiusPickerProps = {
  value: number;
  onChange: (value: number) => void;
};

export function RadiusPicker({ value, onChange }: RadiusPickerProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const colors = {
    selectedBackground: '#0a7ea4',
    selectedText: '#fff',
    unselectedBackground: 'transparent',
    unselectedText: isDark ? '#ECEDEE' : '#11181C',
    unselectedBorder: isDark ? '#3a3a3c' : '#d1d5db',
    label: isDark ? '#ECEDEE' : '#11181C',
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {RADIUS_OPTIONS.map((option) => {
          const isSelected = option.value === value;

          return (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.chip,
                isSelected
                  ? {
                      backgroundColor: colors.selectedBackground,
                      borderColor: colors.selectedBackground,
                    }
                  : {
                      backgroundColor: colors.unselectedBackground,
                      borderColor: colors.unselectedBorder,
                    },
              ]}
              onPress={() => onChange(option.value)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isSelected
                      ? colors.selectedText
                      : colors.unselectedText,
                  },
                  isSelected && styles.chipTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 4,
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextSelected: {
    fontWeight: '600',
  },
});
