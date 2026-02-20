import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Alert,
  Coordinates,
  GeofenceState,
  AlertHistory,
} from '@/src/types';
import {
  CACHED_ALERTS_KEY,
  GEOFENCE_STATES_KEY,
  DEFAULT_COOLDOWN_MINUTES,
} from '@/src/config/constants';
import { haversineDistance, isInsideRadius, isOutsideWithHysteresis } from '@/src/utils/geo.utils';
import { isWithinTimeWindow, isCooldownActive } from '@/src/utils/time.utils';
import { sendLocalNotification } from './notification.service';

export interface GeofenceTrigger {
  alertId: string;
  alertName: string;
  locationName: string;
  triggerType: 'enter' | 'exit';
  distance: number;
  contactSnapshots: Alert['contactSnapshots'];
  autoCallEnabled: boolean;
}

export async function getGeofenceStates(): Promise<
  Record<string, GeofenceState>
> {
  const raw = await AsyncStorage.getItem(GEOFENCE_STATES_KEY);
  return raw ? JSON.parse(raw) : {};
}

export async function saveGeofenceStates(
  states: Record<string, GeofenceState>,
): Promise<void> {
  await AsyncStorage.setItem(GEOFENCE_STATES_KEY, JSON.stringify(states));
}

export async function getCachedAlerts(): Promise<Alert[]> {
  const raw = await AsyncStorage.getItem(CACHED_ALERTS_KEY);
  if (!raw) return [];
  const alerts: Alert[] = JSON.parse(raw);
  // Restore Date objects
  return alerts.map((a) => ({
    ...a,
    lastTriggeredAt: a.lastTriggeredAt
      ? new Date(a.lastTriggeredAt)
      : null,
    createdAt: new Date(a.createdAt),
    updatedAt: new Date(a.updatedAt),
    expiresAt: a.expiresAt ? new Date(a.expiresAt) : null,
  }));
}

export async function checkGeofences(
  userCoord: Coordinates,
): Promise<GeofenceTrigger[]> {
  const alerts = await getCachedAlerts();
  const states = await getGeofenceStates();
  const triggers: GeofenceTrigger[] = [];
  const now = new Date();

  for (const alert of alerts) {
    if (!alert.isActive || alert.status !== 'active') continue;

    // Check time windows
    if (!isWithinTimeWindow(alert.timeWindows, now)) continue;

    // Check cooldown
    if (
      isCooldownActive(
        alert.lastTriggeredAt,
        alert.cooldownMinutes ?? DEFAULT_COOLDOWN_MINUTES,
      )
    )
      continue;

    // Check if expired (one-time alerts)
    if (alert.expiresAt && now > alert.expiresAt) continue;

    const center = alert.locationSnapshot.coordinates;
    const distance = haversineDistance(userCoord, center);
    const previousState: GeofenceState = states[alert.id] ?? 'unknown';
    const inside = isInsideRadius(userCoord, center, alert.radius);
    const outsideWithHysteresis = isOutsideWithHysteresis(
      userCoord,
      center,
      alert.radius,
    );

    let newState: GeofenceState = previousState;
    let triggered: 'enter' | 'exit' | null = null;

    if (inside && previousState !== 'inside') {
      newState = 'inside';
      if (
        previousState !== 'unknown' &&
        (alert.triggerType === 'enter' || alert.triggerType === 'both')
      ) {
        triggered = 'enter';
      }
      // For 'unknown' -> 'inside', also trigger enter (first detection)
      if (
        previousState === 'unknown' &&
        (alert.triggerType === 'enter' || alert.triggerType === 'both')
      ) {
        triggered = 'enter';
      }
    } else if (outsideWithHysteresis && previousState === 'inside') {
      newState = 'outside';
      if (alert.triggerType === 'exit' || alert.triggerType === 'both') {
        triggered = 'exit';
      }
    } else if (!inside && previousState === 'unknown') {
      newState = 'outside';
    }

    states[alert.id] = newState;

    if (triggered) {
      triggers.push({
        alertId: alert.id,
        alertName: alert.name,
        locationName: alert.locationSnapshot.name,
        triggerType: triggered,
        distance,
        contactSnapshots: alert.contactSnapshots,
        autoCallEnabled: alert.autoCallEnabled,
      });
    }
  }

  await saveGeofenceStates(states);
  return triggers;
}

export async function handleTriggers(
  triggers: GeofenceTrigger[],
  userCoord: Coordinates,
): Promise<void> {
  for (const trigger of triggers) {
    const title =
      trigger.triggerType === 'enter'
        ? `Arrived near ${trigger.locationName}`
        : `Left ${trigger.locationName}`;

    const contactNames = trigger.contactSnapshots
      .map((c) => c.name)
      .join(', ');

    const body = trigger.autoCallEnabled
      ? `Tap to call ${contactNames}`
      : `Alert: ${trigger.alertName}`;

    await sendLocalNotification(title, body, {
      alertId: trigger.alertId,
      triggerType: trigger.triggerType,
      autoCall: trigger.autoCallEnabled,
      phoneNumber: trigger.contactSnapshots[0]?.primaryNumber,
      contactName: trigger.contactSnapshots[0]?.name,
    });
  }
}
