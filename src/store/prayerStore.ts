/**
 * Prayer Request Store
 * Global state for prayer request panel visibility
 */

import { create } from 'zustand';

interface PrayerStore {
  isPrayerPanelOpen: boolean;
  openPrayerPanel: () => void;
  closePrayerPanel: () => void;
}

export const usePrayerStore = create<PrayerStore>((set) => ({
  isPrayerPanelOpen: false,
  openPrayerPanel: () => set({ isPrayerPanelOpen: true }),
  closePrayerPanel: () => set({ isPrayerPanelOpen: false }),
}));

