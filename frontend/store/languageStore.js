import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const useLanguageStore = create(
  persist(
    (set) => ({
      language: 'en',
      languageGateSeen: false,
      setLanguage: (language) => set({ language }),
      markLanguageGateSeen: () => set({ languageGateSeen: true }),
    }),
    {
      name: 'nova-language',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
