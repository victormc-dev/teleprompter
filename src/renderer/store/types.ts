export interface AppSettings {
  fontSize: number;
  fontWeight: number;
  textColor: string;
  highlightColor: string;
  lineHeight: number;
  textAlign: 'left' | 'center' | 'right';
  scrollMode: 'auto' | 'manual';
  scrollSpeed: number;
  whisperModel: 'whisper-browser' | 'whisper-tiny' | 'whisper-base' | 'whisper-small' | 'whisper-medium' | 'whisper-large';
  language: string;
  theme: 'light' | 'dark' | 'system';
  apiService: 'browser' | 'openai' | 'azure' | 'custom';
  apiKey: string;
  apiEndpoint: string;
  modelDownloaded: boolean;
}

export type ScrollMode = 'auto' | 'manual';
export type TextAlign = 'left' | 'center' | 'right';
export type WhisperModel = 'whisper-browser' | 'whisper-tiny' | 'whisper-base' | 'whisper-small' | 'whisper-medium' | 'whisper-large';
export type Theme = 'light' | 'dark' | 'system';
export type ApiService = 'browser' | 'openai' | 'azure' | 'custom';

export const DEFAULT_SETTINGS: AppSettings = {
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
