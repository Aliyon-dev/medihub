import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBleContext } from '../context/BleContext';

export default function ConnectionScreen() {
  const ble = useBleContext();
  const [currentTime, setCurrentTime] = useState<string>('');
  const [deviceSignal, setDeviceSignal] = useState<string>('Unknown');

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
      setCurrentTime(`${hours}:${minutes}:${seconds} ${ampm}`);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Update device signal strength when scanning
  useEffect(() => {
    if (ble.devices.length > 0) {
      const getSignal = async () => {
        const signal = await ble.getDeviceSignalStrength(ble.devices[0]);
        setDeviceSignal(signal);
      };
      getSignal();
    }
  }, [ble.devices]);

  const handleSearch = () => {
    console.warn('Search button pressed');
    if (ble.isScanning) {
      console.warn('Stopping scan');
      ble.stopScan();
    } else {
      ble.startScan();
      console.warn('Starting scan');
    }
  };

  const handleConnect = async () => {
    if (ble.isConnected && ble.connectedDevice) {
      await ble.disconnectFromDevice();
    } else if (ble.devices.length > 0) {
      const success = await ble.connectToDevice(ble.devices[0]);
      if (!success) {
        Alert.alert('Connection Failed', ble.error || 'Failed to connect to device');
      }
    } else {
      Alert.alert('No Devices', 'No devices found. Please scan first.');
    }
  };

  const handleSyncTime = async () => {
    const success = await ble.syncTimeToDevice();
    if (success) {
      Alert.alert('Success', 'Time synced successfully');
    } else {
      Alert.alert('Sync Failed', ble.error || 'Failed to sync time');
    }
  };

  const getStatusIcon = () => {
    if (ble.connectionStatus === 'connected') {
      return { name: 'check-circle' as const, color: '#10b981' };
    } else if (ble.connectionStatus === 'connecting') {
      return { name: 'schedule' as const, color: '#f59e0b' };
    }
    return { name: 'error' as const, color: '#d32f2f' };
  };

  const getStatusText = () => {
    switch (ble.connectionStatus) {
      case 'connected':
        return 'CONNECTED';
      case 'connecting':
        return 'CONNECTING...';
      case 'disconnecting':
        return 'DISCONNECTING...';
      default:
        return 'DISCONNECTED';
    }
  };

  const getStatusColor = () => {
    if (ble.connectionStatus === 'connected') {
      return '#d1fae5';
    } else if (ble.connectionStatus === 'connecting') {
      return '#fef3c7';
    }
    return '#fef2f2';
  };

  const getStatusTextColor = () => {
    if (ble.connectionStatus === 'connected') {
      return '#10b981';
    } else if (ble.connectionStatus === 'connecting') {
      return '#f59e0b';
    }
    return '#d32f2f';
  };

  const statusIcon = getStatusIcon();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Header */}
        <View style={styles.header}>
          <MaterialIcons name="medical-services" size={28} color="#0056b2" />
          <Text style={styles.headerTitle}>Sadia</Text>
        </View>

        {/* Status Banner */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>DISPENSER STATUS</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
            <MaterialIcons name={statusIcon.name} size={20} color={statusIcon.color} />
            <Text style={[styles.statusText, { color: getStatusTextColor() }]}>
              {getStatusText()}
            </Text>
          </View>
          <Text style={styles.statusDescription}>
            {ble.connectedDevice ? ble.connectedDevice.name : 'ZAM_MED_01'} is {ble.isConnected ? 'connected' : 'not currently connected'}.
          </Text>
          {ble.error && <Text style={styles.errorText}>{ble.error}</Text>}
        </View>

        {/* Search Action */}
        <TouchableOpacity
          style={[styles.searchButton, ble.isLoading && styles.buttonDisabled]}
          onPress={handleSearch}
          disabled={ble.isLoading}
        >
          {ble.isScanning ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <MaterialIcons name="search" size={24} color="#fff" />
          )}
          <Text style={styles.searchButtonText}>
            {ble.isScanning ? 'Scanning...' : 'Search for Dispenser'}
          </Text>
        </TouchableOpacity>

        {/* Found Device List */}
        {ble.devices.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Found Devices ({ble.devices.length})</Text>
            {ble.devices.map((device) => (
              <View key={device.id} style={styles.deviceCard}>
                <View style={styles.deviceInfo}>
                  <View style={styles.deviceIconContainer}>
                    <MaterialIcons name="bluetooth" size={24} color="#0056b2" />
                  </View>
                  <View>
                    <Text style={styles.deviceName}>{device.name || 'Unknown Device'}</Text>
                    <Text style={styles.deviceSignal}>Signal: {deviceSignal}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[
                    styles.connectButton,
                    (ble.isLoading || ble.connectionStatus === 'connecting') && styles.connectButtonActive,
                  ]}
                  onPress={handleConnect}
                  disabled={ble.isLoading || ble.connectionStatus === 'connecting'}
                >
                  {ble.isLoading && ble.connectionStatus === 'connecting' ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.connectButtonText}>
                      {ble.isConnected ? 'DISCONNECT' : 'CONNECT'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Time Sync Section */}
        <View style={styles.timeSyncCard}>
          <View style={styles.timeRow}>
            <View style={styles.systemTimeLabel}>
              <MaterialIcons name="schedule" size={20} color="#64748b" />
              <Text style={styles.systemTimeText}>System Time</Text>
            </View>
            <View style={styles.timeDisplay}>
              <Text style={styles.timeDisplayText}>{currentTime || '--:--:-- --'}</Text>
            </View>
          </View>
          <View style={styles.syncContainer}>
            <TouchableOpacity
              style={[
                styles.syncButton,
                ble.isConnected && styles.syncButtonActive,
                (ble.isLoading || !ble.isConnected) && styles.syncButtonDisabled,
              ]}
              onPress={handleSyncTime}
              disabled={!ble.isConnected || ble.isLoading}
            >
              {ble.isLoading ? (
                <ActivityIndicator color={ble.isConnected ? '#0056b2' : '#94a3b8'} size="small" />
              ) : (
                <MaterialIcons
                  name="sync"
                  size={20}
                  color={ble.isConnected ? '#0056b2' : '#94a3b8'}
                />
              )}
              <Text style={[styles.syncButtonText, ble.isConnected && styles.syncButtonTextActive]}>
                SYNC TIME
              </Text>
            </TouchableOpacity>
            <Text style={styles.syncHelpText}>
              {ble.isConnected ? 'Ready to sync' : 'Device must be connected to sync time.'}
            </Text>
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
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 999,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  statusDescription: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '500',
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 12,
    marginTop: 8,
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
  buttonDisabled: {
    opacity: 0.6,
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
    flex: 1,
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
  connectButtonActive: {
    backgroundColor: '#d32f2f',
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
  syncButtonActive: {
    backgroundColor: '#f0f9ff',
    borderColor: '#0056b2',
    borderStyle: 'solid',
  },
  syncButtonDisabled: {
    opacity: 0.6,
  },
  syncButtonText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  syncButtonTextActive: {
    color: '#0056b2',
  },
  syncHelpText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#94a3b8',
  },
});
