import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { BACKGROUND_LOCATION_TASK } from '@/src/config/constants';
import { checkGeofences, handleTriggers } from './geofence.service';

// IMPORTANT: This must be called at the top-level of the app entry point.
// It cannot be inside a React component.
TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error('Background location task error:', error);
    return;
  }

  if (data) {
    const { locations } = data as {
      locations: Location.LocationObject[];
    };

    if (locations && locations.length > 0) {
      const currentLocation = locations[0];
      const userCoord = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };

      try {
        const triggers = await checkGeofences(userCoord);
        if (triggers.length > 0) {
          await handleTriggers(triggers, userCoord);
        }
      } catch (err) {
        console.error('Geofence check error:', err);
      }
    }
  }
});

export async function startBackgroundTracking(): Promise<boolean> {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(
    BACKGROUND_LOCATION_TASK,
  );
  if (isRegistered) return true;

  try {
    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: 10000,
      distanceInterval: 50,
      deferredUpdatesInterval: 5000,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'Location Tracking Active',
        notificationBody: 'Monitoring your saved locations',
        notificationColor: '#0a7ea4',
        killServiceOnDestroy: false,
      },
      pausesUpdatesAutomatically: false,
      activityType: Location.ActivityType.Other,
    });
    return true;
  } catch (err) {
    console.error('Failed to start background tracking:', err);
    return false;
  }
}

export async function stopBackgroundTracking(): Promise<void> {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(
    BACKGROUND_LOCATION_TASK,
  );
  if (isRegistered) {
    await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
  }
}

export async function isBackgroundTrackingActive(): Promise<boolean> {
  return await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);
}
