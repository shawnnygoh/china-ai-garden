import { create } from 'zustand';

interface AppState {
  isExhibit1DoorOpen: boolean;
  setExhibit1DoorOpen: (isOpen: boolean) => void;
  isGpuWallTriggered: boolean;
  setGpuWallTriggered: (isTriggered: boolean) => void;
  isGpuWallFallen: boolean;
  setGpuWallFallen: (isFallen: boolean) => void;
  touchedModules: string[];
  setTouchedModules: (modules: string[]) => void;
  isGarageDoorOpen: boolean;
  setGarageDoorOpen: (isOpen: boolean) => void;
  showAIPillars: boolean;
  setShowAIPillars: (show: boolean) => void;
  activatedStations: string[];
  setActivatedStations: (stations: string[]) => void;
  hasEcosystemCore: boolean;
  setHasEcosystemCore: (hasCore: boolean) => void;
  isGardenBloomed: boolean;
  setGardenBloomed: (bloomed: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isExhibit1DoorOpen: false,
  setExhibit1DoorOpen: (isOpen) => set({ isExhibit1DoorOpen: isOpen }),
  isGpuWallTriggered: false,
  setGpuWallTriggered: (isTriggered) => set({ isGpuWallTriggered: isTriggered }),
  isGpuWallFallen: false,
  setGpuWallFallen: (isFallen) => set({ isGpuWallFallen: isFallen }),
  touchedModules: [],
  setTouchedModules: (modules) => set({ touchedModules: modules }),
  isGarageDoorOpen: false,
  setGarageDoorOpen: (isOpen) => set({ isGarageDoorOpen: isOpen }),
  showAIPillars: true,
  setShowAIPillars: (show) => set({ showAIPillars: show }),
  activatedStations: [],
  setActivatedStations: (stations) => set({ activatedStations: stations }),
  hasEcosystemCore: false,
  setHasEcosystemCore: (hasCore) => set({ hasEcosystemCore: hasCore }),
  isGardenBloomed: false,
  setGardenBloomed: (bloomed) => set({ isGardenBloomed: bloomed }),
}));