import React, { useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert as RNAlert,
  useColorScheme,
  Text,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useContactStore } from '@/src/stores/contact.store';
import { useAuthStore } from '@/src/stores/auth.store';
import {
  subscribeToContacts,
  deleteContact,
} from '@/src/services/firestore.service';
import { Contact } from '@/src/types';
import { formatPhoneNumber } from '@/src/utils/format.utils';

export default function ContactsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { contacts, setContacts, setLoading } = useContactStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    const unsubscribe = subscribeToContacts(setContacts);
    return unsubscribe;
  }, [isAuthenticated]);

  const handleDelete = (id: string, name: string) => {
    RNAlert.alert('Delete Contact', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteContact(id),
      },
    ]);
  };

  const renderItem = ({ item }: { item: Contact }) => {
    const primaryPhone = item.phoneNumbers.find((p) => p.isPrimary);
    return (
      <TouchableOpacity
        style={[styles.card, isDark && styles.cardDark]}
        onPress={() =>
          router.push({ pathname: '/contact/[id]', params: { id: item.id } })
        }
      >
        <View style={styles.cardContent}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.textContainer}>
            <Text style={[styles.name, isDark && styles.textDark]}>
              {item.name}
            </Text>
            {primaryPhone && (
              <Text style={[styles.phone, isDark && styles.subTextDark]}>
                {formatPhoneNumber(primaryPhone.number)}
              </Text>
            )}
            <Text style={[styles.phoneCount, isDark && styles.subTextDark]}>
              {item.phoneNumbers.length} phone number
              {item.phoneNumbers.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDelete(item.id, item.name)}
            style={styles.deleteButton}
          >
            <Ionicons name="trash-outline" size={20} color="#dc3545" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="people-outline"
        size={64}
        color={isDark ? '#555' : '#ccc'}
      />
      <Text style={[styles.emptyTitle, isDark && styles.textDark]}>
        No Contacts
      </Text>
      <Text style={[styles.emptyMessage, isDark && styles.subTextDark]}>
        Add contacts to receive calls when alerts trigger
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={contacts.length === 0 ? styles.emptyList : styles.list}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/contact/add')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  containerDark: { backgroundColor: '#151718' },
  list: { padding: 16 },
  emptyList: { flex: 1 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardDark: { backgroundColor: '#1c1c1e' },
  cardContent: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0a7ea4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  textContainer: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#11181C' },
  textDark: { color: '#ECEDEE' },
  phone: { fontSize: 13, color: '#687076', marginTop: 2 },
  subTextDark: { color: '#9BA1A6' },
  phoneCount: { fontSize: 12, color: '#687076', marginTop: 2 },
  deleteButton: { padding: 8 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#11181C',
    marginTop: 16,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#687076',
    textAlign: 'center',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0a7ea4',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
