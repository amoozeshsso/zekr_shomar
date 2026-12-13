export type PhraseStatus = 'running' | 'paused' | 'completed';

export type AppMode = 'setup' | 'counting';

export type ThemeMode = 'light' | 'dark';

export interface PhraseItem {
  id: string;
  phrase: string;
  total: number;
  remaining: number;
  completed: number;
  status: PhraseStatus;
}

export interface MultiCounterSession {
  mode: AppMode;
  items: PhraseItem[];
  activeId: string;
}

export type VibrationAvailability = 'supported' | 'unsupported';

export const MAX_PHRASES = 5;
