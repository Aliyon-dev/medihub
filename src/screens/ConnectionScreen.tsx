import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function ConnectionScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Header */}
        <View style={styles.header}>
          <MaterialIcons name="medical-services" size={28} color="#0056b2" />
          <Text style={styles.headerTitle}>Device Connection</Text>
        </View>

        {/* Status Banner */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>DISPENSER STATUS</Text>
          <View style={styles.statusBadge}>
            <MaterialIcons name="error" size={20} color="#d32f2f" />
            <Text style={styles.statusText}>DISCONNECTED</Text>
          </View>
          <Text style={styles.statusDescription}>ZAM_MED_01 is not currently paired.</Text>
        </View>

        {/* Search Action */}
        <TouchableOpacity style={styles.searchButton}>
          <MaterialIcons name="search" size={24} color="#fff" />
          <Text style={styles.searchButtonText}>Search for Dispenser</Text>
        </TouchableOpacity>

        {/* Found Device List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Found Devices</Text>
          <View style={styles.deviceCard}>
            <View style={styles.deviceInfo}>
              <View style={styles.deviceIconContainer}>
                <MaterialIcons name="bluetooth" size={24} color="#0056b2" />
              </View>
              <View>
                <Text style={styles.deviceName}>ZAM_MED_01</Text>
                <Text style={styles.deviceSignal}>Signal: Strong</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.connectButton}>
              <Text style={styles.connectButtonText}>CONNECT</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Time Sync Section */}
        <View style={styles.timeSyncCard}>
          <View style={styles.timeRow}>
            <View style={styles.systemTimeLabel}>
              <MaterialIcons name="schedule" size={20} color="#64748b" />
              <Text style={styles.systemTimeText}>System Time</Text>
            </View>
            <View style={styles.timeDisplay}>
              <Text style={styles.timeDisplayText}>14:32:05 PM</Text>
            </View>
          </View>
          <View style={styles.syncContainer}>
            <TouchableOpacity style={styles.syncButton} disabled={true}>
              <MaterialIcons name="sync" size={20} color="#94a3b8" />
              <Text style={styles.syncButtonText}>SYNC TIME</Text>
            </TouchableOpacity>
            <Text style={styles.syncHelpText}>Device must be connected to sync time.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7f8',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
    marginTop: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef2f2',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 999,
    marginBottom: 16,
  },
  statusText: {
    color: '#d32f2f',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  statusDescription: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '500',
  },
  searchButton: {
    backgroundColor: '#0056b2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 32,
    shadowColor: '#0056b2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  deviceCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deviceIconContainer: {
    backgroundColor: '#f1f5f9',
    padding: 12,
    borderRadius: 999,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  deviceSignal: {
    fontSize: 13,
    color: '#64748b',
  },
  connectButton: {
    backgroundColor: '#0056b2',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  connectButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  timeSyncCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  systemTimeLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  systemTimeText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748b',
  },
  timeDisplay: {
    backgroundColor: '#0f172a',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  timeDisplayText: {
    color: '#fff',
    fontFamily: 'monospace',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  syncContainer: {
    gap: 12,
  },
  syncButton: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  syncButtonText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  syncHelpText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#94a3b8',
  },
});
