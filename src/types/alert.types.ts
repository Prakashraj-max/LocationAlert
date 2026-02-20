export type TriggerType = 'enter' | 'exit' | 'both';
export type RepeatMode = 'once' | 'daily' | 'weekdays' | 'weekends' | 'custom';
export type AlertStatus = 'active' | 'paused' | 'expired' | 'triggered';
export type GeofenceState = 'inside' | 'outside' | 'unknown';

export interface TimeWindow {
  days: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  startTime: string; // "09:00" (24h format)
  endTime: string; // "17:00"
}

export interface ContactSnapshot {
  id: string;
  name: string;
  primaryNumber: string;
}

export interface LocationSnapshot {
  name: string;
  coordinates: { latitude: number; longitude: number };
}

export interface Alert {
  id: string;
  name: string;
  locationId: string;
  locationSnapshot: LocationSnapshot;
  radius: number;
  triggerType: TriggerType;
  contactIds: string[];
  contactSnapshots: ContactSnapshot[];
  autoCallEnabled: boolean;
  repeatMode: RepeatMode;
  timeWindows: TimeWindow[];
  isActive: boolean;
  status: AlertStatus;
  lastTriggeredAt: Date | null;
  triggerCount: number;
  cooldownMinutes: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date | null;
}

export interface AlertHistory {
  id: string;
  alertId: string;
  alertName: string;
  locationName: string;
  triggerType: 'enter' | 'exit';
  triggeredAt: Date;
  userCoordinates: { latitude: number; longitude: number };
  distanceFromCenter: number;
  contactsNotified: string[];
  callInitiated: boolean;
}
