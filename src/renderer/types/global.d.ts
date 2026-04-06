import type { AppSettings } from '../store/types';

export interface ElectronAPI {
  dialog: {
    openFile: () => Promise<{ content: string; path: string } | null>;
    saveFile: (content: string) => Promise<boolean>;
  };
  app: {
    getPath: (name: string) => Promise<string>;
    getUserDataPath: () => Promise<string>;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
