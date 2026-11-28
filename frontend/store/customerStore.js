import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const useCustomerStore = create(persist((set) => ({
  profile: null,
  measurements: {},
  measurementPreferences: {},
  setMeasurementPreference: (garment, mode) => set((state) => ({ measurementPreferences: { ...state.measurementPreferences, [garment]: mode } })),
  saveProfile: (profile) => set({ profile }),
  saveMeasurement: (garment, measurement) => set((state) => ({
    measurements: { ...state.measurements, [garment]: { ...measurement, updatedAt: new Date().toISOString() } },
    measurementPreferences: { ...state.measurementPreferences, [garment]: 'manual' },
  })),
}), { name: 'nova-customer-v1', storage: createJSONStorage(() => AsyncStorage) }));
