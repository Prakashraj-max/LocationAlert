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
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { addContact } from '@/src/services/firestore.service';
import { PhoneNumber } from '@/src/types';

export default function AddContactScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([
    { label: 'Mobile', number: '', isPrimary: true },
  ]);
  const [saving, setSaving] = useState(false);

  const addPhoneField = () => {
    setPhoneNumbers([
      ...phoneNumbers,
      { label: 'Mobile', number: '', isPrimary: false },
    ]);
  };

  const updatePhone = (index: number, field: keyof PhoneNumber, value: any) => {
    const updated = [...phoneNumbers];
    if (field === 'isPrimary' && value) {
      updated.forEach((p, i) => (p.isPrimary = i === index));
    } else {
      (updated[index] as any)[field] = value;
    }
    setPhoneNumbers(updated);
  };

  const removePhone = (index: number) => {
    if (phoneNumbers.length <= 1) return;
    const updated = phoneNumbers.filter((_, i) => i !== index);
    if (!updated.some((p) => p.isPrimary)) {
      updated[0].isPrimary = true;
    }
    setPhoneNumbers(updated);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a contact name.');
      return;
    }
    const validPhones = phoneNumbers.filter((p) => p.number.trim());
    if (validPhones.length === 0) {
      Alert.alert('Error', 'Please enter at least one phone number.');
      return;
    }

    setSaving(true);
    try {
      await addContact({ name: name.trim(), phoneNumbers: validPhones, notes: notes.trim() });
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save contact.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={[styles.scroll, isDark && styles.scrollDark]}
        contentContainerStyle={styles.content}
      >
        <Text style={[styles.label, isDark && styles.textDark]}>Name</Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          placeholder="Contact name"
          placeholderTextColor="#9BA1A6"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        <Text style={[styles.label, isDark && styles.textDark]}>
          Phone Numbers
        </Text>
        {phoneNumbers.map((phone, index) => (
          <View key={index} style={styles.phoneRow}>
            <TouchableOpacity
              style={[
                styles.primaryToggle,
                phone.isPrimary && styles.primaryToggleActive,
              ]}
              onPress={() => updatePhone(index, 'isPrimary', true)}
            >
              <Ionicons
                name={phone.isPrimary ? 'star' : 'star-outline'}
                size={16}
                color={phone.isPrimary ? '#f59e0b' : '#9BA1A6'}
              />
            </TouchableOpacity>
            <View style={styles.labelPicker}>
              <TouchableOpacity
                onPress={() => {
                  const labels = ['Mobile', 'Work', 'Home', 'Other'];
                  const currentIdx = labels.indexOf(phone.label);
                  const nextIdx = (currentIdx + 1) % labels.length;
                  updatePhone(index, 'label', labels[nextIdx]);
                }}
              >
                <Text style={[styles.labelText, isDark && styles.subTextDark]}>
                  {phone.label}
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.phoneInput, isDark && styles.inputDark]}
              placeholder="+1234567890"
              placeholderTextColor="#9BA1A6"
              value={phone.number}
              onChangeText={(text) => updatePhone(index, 'number', text)}
              keyboardType="phone-pad"
            />
            {phoneNumbers.length > 1 && (
              <TouchableOpacity onPress={() => removePhone(index)}>
                <Ionicons name="close-circle" size={22} color="#dc3545" />
              </TouchableOpacity>
            )}
          </View>
        ))}

        <TouchableOpacity style={styles.addPhoneButton} onPress={addPhoneField}>
          <Ionicons name="add-circle-outline" size={20} color="#0a7ea4" />
          <Text style={styles.addPhoneText}>Add Phone Number</Text>
        </TouchableOpacity>

        <Text style={[styles.label, isDark && styles.textDark]}>
          Notes (Optional)
        </Text>
        <TextInput
          style={[styles.input, styles.notesInput, isDark && styles.inputDark]}
          placeholder="Any notes about this contact..."
          placeholderTextColor="#9BA1A6"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Save Contact</Text>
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
  content: { padding: 16 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#11181C',
    marginBottom: 8,
    marginTop: 16,
  },
  textDark: { color: '#ECEDEE' },
  subTextDark: { color: '#9BA1A6' },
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
  notesInput: { textAlignVertical: 'top', minHeight: 80 },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  primaryToggle: { padding: 4 },
  primaryToggleActive: {},
  labelPicker: {
    backgroundColor: '#e5e5e5',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  labelText: { fontSize: 12, color: '#687076', fontWeight: '500' },
  phoneInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    color: '#11181C',
  },
  addPhoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  addPhoneText: { color: '#0a7ea4', fontSize: 14, fontWeight: '500' },
  saveButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonDisabled: { opacity: 0.7 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
