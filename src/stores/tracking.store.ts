import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Coordinates, GeofenceState } from '@/src/types';

interface TrackingStore {
  isTracking: boolean;
  lastPosition: Coordinates | null;
  geofenceStates: Record<string, GeofenceState>;
  setTracking: (isTracking: boolean) => void;
  setPosition: (position: Coordinates) => void;
  setGeofenceState: (alertId: string, state: GeofenceState) => void;
  clearGeofenceStates: () => void;
}

export const useTrackingStore = create<TrackingStore>()(
  persist(
    (set) => ({
      isTracking: false,
      lastPosition: null,
      geofenceStates: {},
      setTracking: (isTracking) => set({ isTracking }),
      setPosition: (lastPosition) => set({ lastPosition }),
      setGeofenceState: (alertId, state) =>
        set((prev) => ({
          geofenceStates: { ...prev.geofenceStates, [alertId]: state },
        })),
      clearGeofenceStates: () => set({ geofenceStates: {} }),
    }),
    {
      name: 'tracking-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
