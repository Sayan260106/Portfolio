import { create } from 'zustand';

const DEFAULT_WEATHER = {
  status: 'fallback', // 'idle' | 'loading' | 'live' | 'fallback'
  tempC: 22,
  weatherCode: 1,
  label: 'Clear Skies (Default)',
  isDay: true,
  hour: 14,
  locationName: 'Default Courtyard',
  permissionDenied: false,
  lastUpdated: null,
};

export const useGalleryStore = create((set) => ({
  // Experience mode: 'exterior' | 'entering' | 'interior'
  mode: 'exterior',
  setMode: (mode) => set({ mode }),

  // Pointer lock status for FPS camera
  isPointerLocked: false,
  setPointerLocked: (isPointerLocked) => set({ isPointerLocked }),

  // Painting proximity & detail selection
  nearbyPainting: null,
  setNearbyPainting: (nearbyPainting) => set({ nearbyPainting }),

  selectedPainting: null,
  setSelectedPainting: (selectedPainting) => set({ selectedPainting }),

  // UI overlays
  contactOpen: false,
  setContactOpen: (contactOpen) => set({ contactOpen }),

  controlsVisible: true,
  setControlsVisible: (controlsVisible) => set({ controlsVisible }),

  // Optional ambient fountain audio
  audioEnabled: false,
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),

  // Current room / wing label
  currentArea: 'Exterior Courtyard',
  setCurrentArea: (currentArea) => set({ currentArea }),

  // Player position & movement actions
  resetTrigger: 0,
  triggerReset: () =>
    set((s) => ({
      resetTrigger: s.resetTrigger + 1,
      selectedPainting: null,
      contactOpen: false,
    })),

  teleportTarget: null,
  setTeleportTarget: (teleportTarget) => set({ teleportTarget }),

  // Entrance trigger to start camera transition
  enterTrigger: 0,
  triggerEnter: () =>
    set((s) => ({
      mode: 'entering',
      enterTrigger: s.enterTrigger + 1,
      contactOpen: false,
      selectedPainting: null,
    })),

  // Live weather / local time state for Living Window (Module 7)
  weather: DEFAULT_WEATHER,
  setWeather: (partial) =>
    set((s) => ({
      weather: { ...s.weather, ...partial },
    })),

  // Location request counter (allows manual retry from UI)
  locationRequestTrigger: 0,
  requestLocationRefresh: () =>
    set((s) => ({
      locationRequestTrigger: s.locationRequestTrigger + 1,
    })),
}));
