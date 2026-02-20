import { create } from 'zustand';
import { SavedLocation } from '@/src/types';

interface LocationStore {
  locations: SavedLocation[];
  isLoading: boolean;
  selectedLocationId: string | null;
  setLocations: (locations: SavedLocation[]) => void;
  addLocation: (location: SavedLocation) => void;
  updateLocation: (id: string, updates: Partial<SavedLocation>) => void;
  removeLocation: (id: string) => void;
  setSelectedLocationId: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useLocationStore = create<LocationStore>((set) => ({
  locations: [],
  isLoading: false,
  selectedLocationId: null,
  setLocations: (locations) => set({ locations, isLoading: false }),
  addLocation: (location) =>
    set((state) => ({ locations: [...state.locations, location] })),
  updateLocation: (id, updates) =>
    set((state) => ({
      locations: state.locations.map((loc) =>
        loc.id === id ? { ...loc, ...updates } : loc,
      ),
    })),
  removeLocation: (id) =>
    set((state) => ({
      locations: state.locations.filter((loc) => loc.id !== id),
    })),
  setSelectedLocationId: (selectedLocationId) => set({ selectedLocationId }),
  setLoading: (isLoading) => set({ isLoading }),
}));
