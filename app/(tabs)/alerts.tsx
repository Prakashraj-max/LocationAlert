import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert as RNAlert,
  useColorScheme,
  Text,
  SectionList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAlertStore } from '@/src/stores/alert.store';
import { useAuthStore } from '@/src/stores/auth.store';
import {
  subscribeToAlerts,
  deleteAlert,
  updateAlert,
} from '@/src/services/firestore.service';
import { Alert } from '@/src/types';
import { formatDistance } from '@/src/utils/geo.utils';

export default function AlertsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { alerts, setAlerts, setLoading } = useAlertStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    const unsubscribe = subscribeToAlerts(setAlerts);
    return unsubscribe;
  }, [isAuthenticated]);

  const activeAlerts = alerts.filter(
    (a) => a.status === 'active' || a.status === 'paused',
  );
  const pastAlerts = alerts.filter(
    (a) => a.status === 'expired' || a.status === 'triggered',
  );

  const handleToggle = async (alert: Alert) => {
    await updateAlert(alert.id, { isActive: !alert.isActive });
  };

  const handleDelete = (id: string, name: string) => {
    RNAlert.alert('Delete Alert', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteAlert(id),
      },
    ]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#22c55e';
      case 'paused':
        return '#f59e0b';
      case 'expired':
        return '#9BA1A6';
      case 'triggered':
        return '#0a7ea4';
      default:
        return '#687076';
    }
  };

  const renderItem = ({ item }: { item: Alert }) => (
    <TouchableOpacity
      style={[styles.card, isDark && styles.cardDark]}
      onPress={() =>
        router.push({ pathname: '/alert/[id]', params: { id: item.id } })
      }
    >
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          />
          <Text style={[styles.name, isDark && styles.textDark]}>
            {item.name}
          </Text>
        </View>
        <TouchableOpacity onPress={() => handleToggle(item)}>
          <Ionicons
            name={item.isActive ? 'pause-circle' : 'play-circle'}
            size={28}
            color={item.isActive ? '#f59e0b' : '#22c55e'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.detailRow}>
        <Ionicons name="location-outline" size={14} color="#687076" />
        <Text style={[styles.detail, isDark && styles.subTextDark]}>
          {item.locationSnapshot.name} ({formatDistance(item.radius)})
        </Text>
      </View>

      <View style={styles.detailRow}>
        <Ionicons name="swap-horizontal" size={14} color="#687076" />
        <Text style={[styles.detail, isDark && styles.subTextDark]}>
          Trigger: {item.triggerType} | Repeat: {item.repeatMode}
        </Text>
      </View>

      {item.autoCallEnabled && (
        <View style={styles.detailRow}>
          <Ionicons name="call-outline" size={14} color="#0a7ea4" />
          <Text style={[styles.detail, { color: '#0a7ea4' }]}>
            Auto-call: {item.contactSnapshots.map((c) => c.name).join(', ')}
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => handleDelete(item.id, item.name)}
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={18} color="#dc3545" />
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="notifications-off-outline"
        size={64}
        color={isDark ? '#555' : '#ccc'}
      />
      <Text style={[styles.emptyTitle, isDark && styles.textDark]}>
        No Alerts
      </Text>
      <Text style={[styles.emptyMessage, isDark && styles.subTextDark]}>
        Create an alert to get notified when you arrive at a location
      </Text>
    </View>
  );

  const sections = [
    ...(activeAlerts.length > 0
      ? [{ title: 'Active Alerts', data: activeAlerts }]
      : []),
    ...(pastAlerts.length > 0
      ? [{ title: 'Past Alerts', data: pastAlerts }]
      : []),
  ];

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      {alerts.length === 0 ? (
        renderEmpty()
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section }) => (
            <Text style={[styles.sectionHeader, isDark && styles.subTextDark]}>
              {section.title}
            </Text>
          )}
          contentContainerStyle={styles.list}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/alert/create')}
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
  sectionHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#687076',
    marginBottom: 8,
    marginTop: 16,
    textTransform: 'uppercase',
  },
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  name: { fontSize: 16, fontWeight: '600', color: '#11181C' },
  textDark: { color: '#ECEDEE' },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  detail: { fontSize: 13, color: '#687076' },
  subTextDark: { color: '#9BA1A6' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e5e5',
  },
  deleteButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  deleteText: { fontSize: 13, color: '#dc3545' },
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
