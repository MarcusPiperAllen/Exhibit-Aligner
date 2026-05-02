export type ControlPoint = { 
  exhibitPixel: { x: number; y: number } | null; 
  mapLatLng: { lat: number; lng: number } | null;
};

export type TestPit = { 
  id: string; 
  label: string; 
  exhibitPixel: { x: number; y: number }; 
  latLng: { lat: number; lng: number };
};

export type AppState = {
  exhibitImageDataUrl: string | null;
  controlPoints: [ControlPoint, ControlPoint];
  testPits: TestPit[];
  calibrated: boolean;
};

const STORAGE_KEY = 'sitealign_session';

const defaultState: AppState = {
  exhibitImageDataUrl: null,
  controlPoints: [
    { exhibitPixel: null, mapLatLng: null },
    { exhibitPixel: null, mapLatLng: null }
  ],
  testPits: [],
  calibrated: false,
};

export function loadState(): AppState {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Failed to load state", e);
  }
  return defaultState;
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save state", e);
  }
}

export function clearState(): AppState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Failed to clear state", e);
  }
  return defaultState;
}