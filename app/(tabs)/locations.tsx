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

import { useLocationStore } from '@/src/stores/location.store';
import { useAuthStore } from '@/src/stores/auth.store';
import {
  subscribeToLocations,
  deleteLocation,
} from '@/src/services/firestore.service';
import { SavedLocation } from '@/src/types';
import { formatDistance } from '@/src/utils/geo.utils';

export default function LocationsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { locations, setLocations, setLoading } = useLocationStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    const unsubscribe = subscribeToLocations(setLocations);
    return unsubscribe;
  }, [isAuthenticated]);

  const handleDelete = (id: string, name: string) => {
    RNAlert.alert('Delete Location', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteLocation(id),
      },
    ]);
  };

  const renderItem = ({ item }: { item: SavedLocation }) => (
    <TouchableOpacity
      style={[styles.card, isDark && styles.cardDark]}
      onPress={() =>
        router.push({ pathname: '/location/[id]', params: { id: item.id } })
      }
    >
      <View style={styles.cardContent}>
        <View style={styles.iconContainer}>
          <Ionicons name="location" size={24} color="#0a7ea4" />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.name, isDark && styles.textDark]}>
            {item.name}
          </Text>
          <Text style={[styles.address, isDark && styles.subTextDark]}>
            {item.address}
          </Text>
          <Text style={[styles.radius, isDark && styles.subTextDark]}>
            Radius: {formatDistance(item.defaultRadius)}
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

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="location-outline"
        size={64}
        color={isDark ? '#555' : '#ccc'}
      />
      <Text style={[styles.emptyTitle, isDark && styles.textDark]}>
        No Saved Locations
      </Text>
      <Text style={[styles.emptyMessage, isDark && styles.subTextDark]}>
        Long press on the map or tap + to add a location
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <FlatList
        data={locations}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={locations.length === 0 ? styles.emptyList : styles.list}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/location/add')}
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
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e6f4fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#11181C' },
  textDark: { color: '#ECEDEE' },
  address: { fontSize: 13, color: '#687076', marginTop: 2 },
  subTextDark: { color: '#9BA1A6' },
  radius: { fontSize: 12, color: '#687076', marginTop: 4 },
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
