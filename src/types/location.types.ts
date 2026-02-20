export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  address: string;
  coordinates: Coordinates;
  defaultRadius: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RadiusOption {
  label: string;
  value: number;
}
