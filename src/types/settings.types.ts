export type ThemeMode = 'light' | 'dark' | 'system';
export type NotificationType = 'notification' | 'call' | 'both';

export interface AppSettings {
  theme: ThemeMode;
  trackingEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  notificationsEnabled: boolean;
}
