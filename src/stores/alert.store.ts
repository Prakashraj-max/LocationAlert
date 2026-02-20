import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from '@/src/types';
import { CACHED_ALERTS_KEY } from '@/src/config/constants';

interface AlertStore {
  alerts: Alert[];
  isLoading: boolean;
  setAlerts: (alerts: Alert[]) => void;
  addAlert: (alert: Alert) => void;
  updateAlert: (id: string, updates: Partial<Alert>) => void;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
  setLoading: (loading: boolean) => void;
  syncToLocalCache: () => Promise<void>;
}

export const useAlertStore = create<AlertStore>((set, get) => ({
  alerts: [],
  isLoading: false,
  setAlerts: (alerts) => {
    set({ alerts, isLoading: false });
    get().syncToLocalCache();
  },
  addAlert: (alert) => {
    set((state) => ({ alerts: [...state.alerts, alert] }));
    get().syncToLocalCache();
  },
  updateAlert: (id, updates) => {
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === id ? { ...a, ...updates } : a,
      ),
    }));
    get().syncToLocalCache();
  },
  removeAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.filter((a) => a.id !== id),
    }));
    get().syncToLocalCache();
  },
  toggleAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === id ? { ...a, isActive: !a.isActive } : a,
      ),
    }));
    get().syncToLocalCache();
  },
  setLoading: (isLoading) => set({ isLoading }),
  syncToLocalCache: async () => {
    const activeAlerts = get().alerts.filter((a) => a.isActive);
    await AsyncStorage.setItem(
      CACHED_ALERTS_KEY,
      JSON.stringify(activeAlerts),
    );
  },
}));
