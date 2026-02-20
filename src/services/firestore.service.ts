import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { SavedLocation, Contact, Alert, AlertHistory } from '@/src/types';

function getUserId(): string {
  const user = auth().currentUser;
  if (!user) throw new Error('User not authenticated');
  return user.uid;
}

function userCollection(subcollection: string) {
  return firestore()
    .collection('users')
    .doc(getUserId())
    .collection(subcollection);
}

// --- Locations ---

export async function addLocation(
  data: Omit<SavedLocation, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const ref = userCollection('locations').doc();
  await ref.set({
    ...data,
    id: ref.id,
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
  return ref.id;
}

export async function updateLocation(
  id: string,
  data: Partial<SavedLocation>,
): Promise<void> {
  await userCollection('locations').doc(id).update({
    ...data,
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
}

export async function deleteLocation(id: string): Promise<void> {
  await userCollection('locations').doc(id).delete();
}

export function subscribeToLocations(
  callback: (locations: SavedLocation[]) => void,
) {
  return userCollection('locations')
    .orderBy('createdAt', 'desc')
    .onSnapshot((snapshot) => {
      const locations = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate() ?? new Date(),
          updatedAt: data.updatedAt?.toDate() ?? new Date(),
        } as SavedLocation;
      });
      callback(locations);
    });
}

// --- Contacts ---

export async function addContact(
  data: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const ref = userCollection('contacts').doc();
  await ref.set({
    ...data,
    id: ref.id,
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
  return ref.id;
}

export async function updateContact(
  id: string,
  data: Partial<Contact>,
): Promise<void> {
  await userCollection('contacts').doc(id).update({
    ...data,
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
}

export async function deleteContact(id: string): Promise<void> {
  await userCollection('contacts').doc(id).delete();
}

export function subscribeToContacts(callback: (contacts: Contact[]) => void) {
  return userCollection('contacts')
    .orderBy('createdAt', 'desc')
    .onSnapshot((snapshot) => {
      const contacts = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate() ?? new Date(),
          updatedAt: data.updatedAt?.toDate() ?? new Date(),
        } as Contact;
      });
      callback(contacts);
    });
}

// --- Alerts ---

export async function addAlert(
  data: Omit<Alert, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const ref = userCollection('alerts').doc();
  await ref.set({
    ...data,
    id: ref.id,
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
  return ref.id;
}

export async function updateAlert(
  id: string,
  data: Partial<Alert>,
): Promise<void> {
  await userCollection('alerts').doc(id).update({
    ...data,
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
}

export async function deleteAlert(id: string): Promise<void> {
  await userCollection('alerts').doc(id).delete();
}

export function subscribeToAlerts(callback: (alerts: Alert[]) => void) {
  return userCollection('alerts')
    .orderBy('createdAt', 'desc')
    .onSnapshot((snapshot) => {
      const alerts = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate() ?? new Date(),
          updatedAt: data.updatedAt?.toDate() ?? new Date(),
          lastTriggeredAt: data.lastTriggeredAt?.toDate() ?? null,
          expiresAt: data.expiresAt?.toDate() ?? null,
        } as Alert;
      });
      callback(alerts);
    });
}

// --- Alert History ---

export async function addAlertHistory(
  data: Omit<AlertHistory, 'id'>,
): Promise<string> {
  const ref = userCollection('alertHistory').doc();
  await ref.set({
    ...data,
    id: ref.id,
  });
  return ref.id;
}

export function subscribeToAlertHistory(
  callback: (history: AlertHistory[]) => void,
) {
  return userCollection('alertHistory')
    .orderBy('triggeredAt', 'desc')
    .limit(50)
    .onSnapshot((snapshot) => {
      const history = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          triggeredAt: data.triggeredAt?.toDate() ?? new Date(),
        } as AlertHistory;
      });
      callback(history);
    });
}
