import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert as RNAlert,
  useColorScheme,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAlertStore } from '@/src/stores/alert.store';
import { useLocationStore } from '@/src/stores/location.store';
import { useContactStore } from '@/src/stores/contact.store';
import { updateAlert } from '@/src/services/firestore.service';
import { RADIUS_OPTIONS } from '@/constants/radius-options';
import { TriggerType, RepeatMode, ContactSnapshot } from '@/src/types';

export default function EditAlertScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { alerts } = useAlertStore();
  const { locations } = useLocationStore();
  const { contacts } = useContactStore();

  const alert = alerts.find((a) => a.id === id);

  const [name, setName] = useState(alert?.name ?? '');
  const [radius, setRadius] = useState(alert?.radius ?? 500);
  const [triggerType, setTriggerType] = useState<TriggerType>(
    alert?.triggerType ?? 'enter',
  );
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>(
    alert?.contactIds ?? [],
  );
  const [autoCallEnabled, setAutoCallEnabled] = useState(
    alert?.autoCallEnabled ?? false,
  );
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(
    alert?.repeatMode ?? 'daily',
  );
  const [isActive, setIsActive] = useState(alert?.isActive ?? true);
  const [saving, setSaving] = useState(false);

  if (!alert) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={isDark ? styles.textDark : undefined}>
          Alert not found
        </Text>
      </View>
    );
  }

  const toggleContact = (cId: string) => {
    setSelectedContactIds((prev) =>
      prev.includes(cId) ? prev.filter((c) => c !== cId) : [...prev, cId],
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      RNAlert.alert('Error', 'Please enter an alert name.');
      return;
    }

    const contactSnapshots: ContactSnapshot[] = selectedContactIds
      .map((cId) => {
        const c = contacts.find((ct) => ct.id === cId);
        if (!c) return null;
        const primary =
          c.phoneNumbers.find((p) => p.isPrimary) ?? c.phoneNumbers[0];
        return { id: c.id, name: c.name, primaryNumber: primary?.number ?? '' };
      })
      .filter(Boolean) as ContactSnapshot[];

    setSaving(true);
    try {
      await updateAlert(id!, {
        name: name.trim(),
        radius,
        triggerType,
        contactIds: selectedContactIds,
        contactSnapshots,
        autoCallEnabled,
        repeatMode,
        isActive,
      });
      router.back();
    } catch (err: any) {
      RNAlert.alert('Error', err.message || 'Failed to update alert.');
    } finally {
      setSaving(false);
    }
  };

  const triggerOptions: { label: string; value: TriggerType }[] = [
    { label: 'Enter', value: 'enter' },
    { label: 'Exit', value: 'exit' },
    { label: 'Both', value: 'both' },
  ];

  const repeatOptions: { label: string; value: RepeatMode }[] = [
    { label: 'Once', value: 'once' },
    { label: 'Daily', value: 'daily' },
    { label: 'Weekdays', value: 'weekdays' },
    { label: 'Weekends', value: 'weekends' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={[styles.scroll, isDark && styles.scrollDark]}
        contentContainerStyle={styles.content}
      >
        {/* Location info */}
        <View style={[styles.locationInfo, isDark && styles.locationInfoDark]}>
          <Ionicons name="location" size={20} color="#0a7ea4" />
          <Text style={[styles.locationName, isDark && styles.textDark]}>
            {alert.locationSnapshot.name}
          </Text>
        </View>

        {/* Active toggle */}
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, isDark && styles.textDark]}>
            Active
          </Text>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: '#ccc', true: '#22c55e' }}
          />
        </View>

        <Text style={[styles.label, isDark && styles.textDark]}>
          Alert Name
        </Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={name}
          onChangeText={setName}
          placeholder="Alert name"
          placeholderTextColor="#9BA1A6"
        />

        <Text style={[styles.label, isDark && styles.textDark]}>Radius</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {RADIUS_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.chip,
                radius === option.value && styles.chipActive,
              ]}
              onPress={() => setRadius(option.value)}
            >
              <Text
                style={[
                  styles.chipText,
                  radius === option.value && styles.chipTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={[styles.label, isDark && styles.textDark]}>
          Trigger When
        </Text>
        <View style={styles.optionRow}>
          {triggerOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.optionButton,
                triggerType === opt.value && styles.optionButtonActive,
              ]}
              onPress={() => setTriggerType(opt.value)}
            >
              <Text
                style={[
                  styles.optionText,
                  triggerType === opt.value && styles.optionTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, isDark && styles.textDark]}>
          Notify Contacts
        </Text>
        <View style={styles.contactList}>
          {contacts.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[
                styles.contactChip,
                selectedContactIds.includes(c.id) && styles.contactChipActive,
              ]}
              onPress={() => toggleContact(c.id)}
            >
              <Text
                style={[
                  styles.contactChipText,
                  selectedContactIds.includes(c.id) && styles.contactChipTextActive,
                ]}
              >
                {c.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, isDark && styles.textDark]}>
            Auto Call
          </Text>
          <Switch
            value={autoCallEnabled}
            onValueChange={setAutoCallEnabled}
            trackColor={{ false: '#ccc', true: '#0a7ea4' }}
          />
        </View>

        <Text style={[styles.label, isDark && styles.textDark]}>Repeat</Text>
        <View style={styles.optionRow}>
          {repeatOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.chip,
                repeatMode === opt.value && styles.chipActive,
              ]}
              onPress={() => setRepeatMode(opt.value)}
            >
              <Text
                style={[
                  styles.chipText,
                  repeatMode === opt.value && styles.chipTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Update Alert</Text>
          )}
        </TouchableOpacity>

        {/* Stats */}
        <View style={[styles.statsCard, isDark && styles.statsCardDark]}>
          <Text style={[styles.statsTitle, isDark && styles.textDark]}>
            Stats
          </Text>
          <Text style={[styles.statText, isDark && styles.subTextDark]}>
            Times triggered: {alert.triggerCount}
          </Text>
          {alert.lastTriggeredAt && (
            <Text style={[styles.statText, isDark && styles.subTextDark]}>
              Last triggered: {alert.lastTriggeredAt.toLocaleString()}
            </Text>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
  scroll: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollDark: { backgroundColor: '#151718' },
  content: { padding: 16, paddingBottom: 40 },
  textDark: { color: '#ECEDEE' },
  subTextDark: { color: '#9BA1A6' },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#e6f4fe',
    padding: 12,
    borderRadius: 8,
  },
  locationInfoDark: { backgroundColor: '#1a3a4a' },
  locationName: { fontSize: 15, fontWeight: '600', color: '#11181C' },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#11181C',
    marginBottom: 8,
    marginTop: 20,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#11181C',
  },
  inputDark: {
    backgroundColor: '#1c1c1e',
    borderColor: '#2c2c2e',
    color: '#ECEDEE',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    marginRight: 8,
    backgroundColor: '#fff',
  },
  chipActive: { backgroundColor: '#0a7ea4', borderColor: '#0a7ea4' },
  chipText: { fontSize: 14, color: '#687076' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  optionRow: { flexDirection: 'row', gap: 8 },
  optionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  optionButtonActive: { backgroundColor: '#0a7ea4', borderColor: '#0a7ea4' },
  optionText: { fontSize: 14, color: '#687076' },
  optionTextActive: { color: '#fff', fontWeight: '600' },
  contactList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  contactChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    backgroundColor: '#fff',
  },
  contactChipActive: { backgroundColor: '#0a7ea4', borderColor: '#0a7ea4' },
  contactChipText: { fontSize: 14, color: '#687076' },
  contactChipTextActive: { color: '#fff' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  switchLabel: { fontSize: 16, fontWeight: '500', color: '#11181C' },
  saveButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  saveButtonDisabled: { opacity: 0.7 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
  },
  statsCardDark: { backgroundColor: '#1c1c1e' },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#11181C',
    marginBottom: 8,
  },
  statText: { fontSize: 14, color: '#687076', marginTop: 4 },
});
