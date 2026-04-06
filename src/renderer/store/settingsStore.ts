import { create } from 'zustand';
import type { AppSettings, Theme, ApiService } from './types';

const DEFAULT_SETTINGS: AppSettings = {
  fontSize: 32,
  fontWeight: 400,
  textColor: '#000000',
  highlightColor: '#22c55e',
  lineHeight: 1.8,
  textAlign: 'left',
  scrollMode: 'auto',
  scrollSpeed: 1,
  whisperModel: 'whisper-base',
  language: 'zh-CN',
  theme: 'system',
  apiService: 'browser',
  apiKey: '',
  apiEndpoint: '',
  modelDownloaded: false,
};

interface SettingsStore extends AppSettings {
  updateSettings: (settings: Partial<AppSettings>) => void;
  resetSettings: () => void;
  getEffectiveTheme: () => 'light' | 'dark';
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...DEFAULT_SETTINGS,
  
  updateSettings: (newSettings: Partial<AppSettings>) => {
    set(newSettings);
    try {
      const currentState = get();
      localStorage.setItem('teleprompter-settings', JSON.stringify({ ...DEFAULT_SETTINGS, ...currentState, ...newSettings }));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  },
  
  resetSettings: () => {
    set(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem('teleprompter-settings');
    } catch (e) {
      console.error('Failed to reset settings:', e);
    }
  },

  getEffectiveTheme: () => {
    const theme = get().theme;
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme;
  },
}));

export function loadStoredSettings() {
  try {
    const stored = localStorage.getItem('teleprompter-settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      useSettingsStore.setState({ ...DEFAULT_SETTINGS, ...parsed });
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
}

export function getSystemTheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
