import React from 'react';
import { Circle } from 'react-native-maps';

import { Coordinates } from '@/src/types';

interface RadiusCircleProps {
  center: Coordinates;
  radius: number;
  isActive?: boolean;
}

const PRIMARY_COLOR = '#0a7ea4';
const GRAY_COLOR = '#687076';

export default function RadiusCircle({
  center,
  radius,
  isActive = true,
}: RadiusCircleProps) {
  const fillColor = isActive
    ? 'rgba(10, 126, 164, 0.15)'
    : 'rgba(104, 112, 118, 0.1)';

  const strokeColor = isActive
    ? 'rgba(10, 126, 164, 0.5)'
    : 'rgba(104, 112, 118, 0.3)';

  return (
    <Circle
      center={center}
      radius={radius}
      fillColor={fillColor}
      strokeColor={strokeColor}
      strokeWidth={isActive ? 2 : 1}
    />
  );
}
