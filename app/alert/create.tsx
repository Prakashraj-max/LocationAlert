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
  Alert,
  useColorScheme,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useLocationStore } from '@/src/stores/location.store';
import { useContactStore } from '@/src/stores/contact.store';
import { addAlert } from '@/src/services/firestore.service';
import { RADIUS_OPTIONS } from '@/constants/radius-options';
import {
  TriggerType,
  RepeatMode,
  TimeWindow,
  ContactSnapshot,
} from '@/src/types';
import { DEFAULT_COOLDOWN_MINUTES } from '@/src/config/constants';

export default function CreateAlertScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { locations } = useLocationStore();
  const { contacts } = useContactStore();

  const [name, setName] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [radius, setRadius] = useState(500);
  const [triggerType, setTriggerType] = useState<TriggerType>('enter');
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [autoCallEnabled, setAutoCallEnabled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('daily');
  const [timeWindowEnabled, setTimeWindowEnabled] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [saving, setSaving] = useState(false);

  const selectedLocation = locations.find((l) => l.id === selectedLocationId);

  const toggleContact = (id: string) => {
    setSelectedContactIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter an alert name.');
      return;
    }
    if (!selectedLocation) {
      Alert.alert('Error', 'Please select a location.');
      return;
    }

    const contactSnapshots: ContactSnapshot[] = selectedContactIds
      .map((cId) => {
        const c = contacts.find((ct) => ct.id === cId);
        if (!c) return null;
        const primary = c.phoneNumbers.find((p) => p.isPrimary) ?? c.phoneNumbers[0];
        return { id: c.id, name: c.name, primaryNumber: primary?.number ?? '' };
      })
      .filter(Boolean) as ContactSnapshot[];

    const timeWindows: TimeWindow[] = timeWindowEnabled
      ? [{ days: selectedDays, startTime, endTime }]
      : [];

    setSaving(true);
    try {
      await addAlert({
        name: name.trim(),
        locationId: selectedLocation.id,
        locationSnapshot: {
          name: selectedLocation.name,
          coordinates: selectedLocation.coordinates,
        },
        radius,
        triggerType,
        contactIds: selectedContactIds,
        contactSnapshots,
        autoCallEnabled,
        repeatMode,
        timeWindows,
        isActive: true,
        status: 'active',
        lastTriggeredAt: null,
        triggerCount: 0,
        cooldownMinutes: DEFAULT_COOLDOWN_MINUTES,
        expiresAt: null,
      });
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create alert.');
    } finally {
      setSaving(false);
    }
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const triggerOptions: { label: string; value: TriggerType; icon: string }[] = [
    { label: 'Enter', value: 'enter', icon: 'enter-outline' },
    { label: 'Exit', value: 'exit', icon: 'exit-outline' },
    { label: 'Both', value: 'both', icon: 'swap-horizontal' },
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
        {/* Alert Name */}
        <Text style={[styles.label, isDark && styles.textDark]}>
          Alert Name
        </Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          placeholder="e.g., Office Arrival Alert"
          placeholderTextColor="#9BA1A6"
          value={name}
          onChangeText={setName}
        />

        {/* Select Location */}
        <Text style={[styles.label, isDark && styles.textDark]}>
          Select Location
        </Text>
        {locations.length === 0 ? (
          <Text style={[styles.hint, isDark && styles.subTextDark]}>
            No saved locations. Add one from the Map tab first.
          </Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {locations.map((loc) => (
              <TouchableOpacity
                key={loc.id}
                style={[
                  styles.locationChip,
                  selectedLocationId === loc.id && styles.locationChipActive,
                ]}
                onPress={() => {
                  setSelectedLocationId(loc.id);
                  setRadius(loc.defaultRadius);
                }}
              >
                <Ionicons
                  name="location"
                  size={14}
                  color={selectedLocationId === loc.id ? '#fff' : '#0a7ea4'}
                />
                <Text
                  style={[
                    styles.locationChipText,
                    selectedLocationId === loc.id && styles.locationChipTextActive,
                  ]}
                >
                  {loc.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Radius */}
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

        {/* Trigger Type */}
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
              <Ionicons
                name={opt.icon as any}
                size={18}
                color={triggerType === opt.value ? '#fff' : '#687076'}
              />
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

        {/* Select Contacts */}
        <Text style={[styles.label, isDark && styles.textDark]}>
          Notify Contacts (Optional)
        </Text>
        {contacts.length === 0 ? (
          <Text style={[styles.hint, isDark && styles.subTextDark]}>
            No saved contacts. Add them from the Contacts tab.
          </Text>
        ) : (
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
                <Ionicons
                  name={
                    selectedContactIds.includes(c.id)
                      ? 'checkmark-circle'
                      : 'person-outline'
                  }
                  size={16}
                  color={
                    selectedContactIds.includes(c.id) ? '#fff' : '#687076'
                  }
                />
                <Text
                  style={[
                    styles.contactChipText,
                    selectedContactIds.includes(c.id) &&
                      styles.contactChipTextActive,
                  ]}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Auto Call */}
        <View style={styles.switchRow}>
          <View>
            <Text style={[styles.switchLabel, isDark && styles.textDark]}>
              Auto Call
            </Text>
            <Text style={[styles.switchDescription, isDark && styles.subTextDark]}>
              Automatically initiate a call when alert triggers
            </Text>
          </View>
          <Switch
            value={autoCallEnabled}
            onValueChange={setAutoCallEnabled}
            trackColor={{ false: '#ccc', true: '#0a7ea4' }}
          />
        </View>

        {/* Repeat Mode */}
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

        {/* Time Window */}
        <View style={styles.switchRow}>
          <View>
            <Text style={[styles.switchLabel, isDark && styles.textDark]}>
              Time Window
            </Text>
            <Text style={[styles.switchDescription, isDark && styles.subTextDark]}>
              Only trigger during specific hours
            </Text>
          </View>
          <Switch
            value={timeWindowEnabled}
            onValueChange={setTimeWindowEnabled}
            trackColor={{ false: '#ccc', true: '#0a7ea4' }}
          />
        </View>

        {timeWindowEnabled && (
          <View style={[styles.timeSection, isDark && styles.timeSectionDark]}>
            <View style={styles.timeRow}>
              <Text style={[styles.timeLabel, isDark && styles.textDark]}>
                Start:
              </Text>
              <TextInput
                style={[styles.timeInput, isDark && styles.inputDark]}
                value={startTime}
                onChangeText={setStartTime}
                placeholder="09:00"
                placeholderTextColor="#9BA1A6"
              />
              <Text style={[styles.timeLabel, isDark && styles.textDark]}>
                End:
              </Text>
              <TextInput
                style={[styles.timeInput, isDark && styles.inputDark]}
                value={endTime}
                onChangeText={setEndTime}
                placeholder="17:00"
                placeholderTextColor="#9BA1A6"
              />
            </View>
            <View style={styles.daysRow}>
              {dayNames.map((day, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayChip,
                    selectedDays.includes(index) && styles.dayChipActive,
                  ]}
                  onPress={() => toggleDay(index)}
                >
                  <Text
                    style={[
                      styles.dayChipText,
                      selectedDays.includes(index) && styles.dayChipTextActive,
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Create Alert</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollDark: { backgroundColor: '#151718' },
  content: { padding: 16, paddingBottom: 40 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#11181C',
    marginBottom: 8,
    marginTop: 20,
  },
  textDark: { color: '#ECEDEE' },
  subTextDark: { color: '#9BA1A6' },
  hint: { fontSize: 13, color: '#687076', fontStyle: 'italic' },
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
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#0a7ea4',
    marginRight: 8,
    backgroundColor: '#fff',
  },
  locationChipActive: { backgroundColor: '#0a7ea4' },
  locationChipText: { fontSize: 14, color: '#0a7ea4' },
  locationChipTextActive: { color: '#fff', fontWeight: '600' },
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    backgroundColor: '#fff',
  },
  optionButtonActive: { backgroundColor: '#0a7ea4', borderColor: '#0a7ea4' },
  optionText: { fontSize: 14, color: '#687076' },
  optionTextActive: { color: '#fff', fontWeight: '600' },
  contactList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  contactChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
    paddingVertical: 8,
  },
  switchLabel: { fontSize: 16, fontWeight: '500', color: '#11181C' },
  switchDescription: { fontSize: 13, color: '#687076', marginTop: 2 },
  timeSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
  },
  timeSectionDark: { backgroundColor: '#1c1c1e' },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  timeLabel: { fontSize: 14, color: '#11181C' },
  timeInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    textAlign: 'center',
    color: '#11181C',
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayChip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    backgroundColor: '#fff',
  },
  dayChipActive: { backgroundColor: '#0a7ea4', borderColor: '#0a7ea4' },
  dayChipText: { fontSize: 12, color: '#687076', fontWeight: '500' },
  dayChipTextActive: { color: '#fff' },
  saveButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  saveButtonDisabled: { opacity: 0.7 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
