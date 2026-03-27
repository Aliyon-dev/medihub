import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBleContext } from '../context/BleContext';
import { MedicationSchedule } from '../useBle';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DashboardScreen() {
  const ble = useBleContext();

  const [battery] = useState(82);
  const [lastSynced, setLastSynced] = useState('00:56 AM');
  const [nextDose] = useState('08:00 AM');
  const [lastDose] = useState('06:00 AM');
  const [upcomingSchedules] = useState<MedicationSchedule[]>([
    { id: '1', time: '08:00', dosage: '2 pills' },
  ]);

  const handleTestDispense = () => {
    if (!ble.isConnected) {
      Alert.alert('Device Not Connected', 'Please connect to the dispenser first.');
      return;
    }

    Alert.alert('Test Dispense', 'Dispense a test pill from the dispenser?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Dispense',
        onPress: () => {
          ble.sendMessage('DISPENSE');
          Alert.alert('Success', 'Test pill dispensed');
        },
      },
    ]);
  };

  const handleSyncTime = async () => {
    if (!ble.isConnected) {
      Alert.alert('Device Not Connected', 'Please connect to the dispenser first.');
      return;
    }

    const success = await ble.syncTimeToDevice();

    if (success) {
      const now = new Date();
      const rawHour = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const ampm = rawHour >= 12 ? 'PM' : 'AM';
      const displayHour = rawHour % 12 || 12;

      setLastSynced(`${String(displayHour).padStart(2, '0')}:${minutes} ${ampm}`);
      Alert.alert('Success', 'Time synced successfully');
    } else {
      Alert.alert('Sync Failed', ble.error || 'Failed to sync time');
    }
  };

  const handleFindDispenser = () => {
    if (!ble.isConnected) {
      Alert.alert('Find Dispenser', 'Connect to the dispenser to locate it.');
      return;
    }

    Alert.alert('Find Dispenser', 'Locating dispenser...');
  };

  const formatTimeForDisplay = (time: string): string => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <MaterialIcons name="medical-services" size={28} color="#0056b2" />
            <Text style={styles.headerTitle}>Sadia</Text>
          </View>

          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton}>
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>1</Text>
              </View>
              <MaterialIcons name="notifications" size={24} color="#334155" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconButton}>
              <MaterialIcons name="settings" size={24} color="#94a3b8" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.statusBadge}>
              <MaterialIcons
                name={ble.isConnected ? 'check-circle' : 'error'}
                size={20}
                color={ble.isConnected ? '#10b981' : '#ef4444'}
              />
              <Text style={styles.statusLabel}>Device Status</Text>
            </View>

            <View style={styles.batteryContainer}>
              <View style={styles.batteryWrapper}>
                <View style={styles.batteryBar}>
                  <View style={[styles.batteryFill, { width: `${battery}%` }]} />
                </View>
                <View style={styles.batteryCap} />
              </View>
              <Text style={styles.batteryText}>{battery}%</Text>
            </View>
          </View>

          <Text style={ble.isConnected ? styles.connectedText : styles.disconnectedText}>
            {ble.isConnected ? 'Connected' : 'Not connected'}
          </Text>

          <View style={styles.deviceRow}>
            <Text style={styles.deviceName}>
              {ble.connectedDevice?.name || 'ZAM_MED_01'}
            </Text>

            <View style={styles.signalContainer}>
              <MaterialIcons name="bluetooth" size={16} color="#0056b2" />
              <MaterialIcons name="signal-cellular-4-bar" size={16} color="#0056b2" />
              <Text style={styles.signalText}>34</Text>
            </View>
          </View>

          <View style={styles.dosageInfo}>
            <View style={styles.doseBlock}>
              <Text style={styles.dosageLabel}>Next Dose</Text>
              <Text style={styles.dosageTime}>{nextDose}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.doseBlock}>
              <Text style={styles.dosageLabel}>Last Dose</Text>
              <Text style={styles.dosageTime}>{lastDose}</Text>
            </View>
          </View>

          <View style={styles.syncInfo}>
            <MaterialIcons name="update" size={14} color="#94a3b8" />
            <Text style={styles.syncText}>Last Synced: {lastSynced}</Text>
          </View>
        </View>

        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.primaryButton,
              !ble.isConnected && styles.disabledButton,
            ]}
            onPress={handleTestDispense}
            activeOpacity={0.85}
          >
            <MaterialIcons name="medical-services" size={26} color="#fff" />

            <View style={styles.actionButtonTextContainer}>
              <Text style={styles.primaryButtonTitle}>Test Dispense</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={handleSyncTime}
            activeOpacity={0.85}
          >
            <MaterialIcons name="schedule" size={26} color="#0056b2" />

            <View style={styles.actionButtonTextContainer}>
              <Text style={styles.secondaryButtonTitle}>Sync Time</Text>
            </View>

            <MaterialIcons name="chevron-right" size={22} color="#0056b2" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.actionButton, styles.tertiaryButton]}
          onPress={handleFindDispenser}
          activeOpacity={0.85}
        >
          <MaterialIcons name="search" size={24} color="#334155" />

          <View style={styles.actionButtonTextContainer}>
            <Text style={styles.tertiaryButtonTitle}>Find Dispenser</Text>
            <Text style={styles.tertiaryButtonSubtitle}>Locate your dispenser</Text>
          </View>

          <MaterialIcons name="chevron-right" size={24} color="#334155" />
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Schedule</Text>

          {upcomingSchedules.map((schedule) => (
            <View key={schedule.id} style={styles.scheduleCard}>
              <View style={styles.scheduleIconContainer}>
                <MaterialIcons name="local-pharmacy" size={28} color="#f59e0b" />
              </View>

              <View style={styles.scheduleContent}>
                <Text style={styles.scheduleTitle}>Upcoming Dose Reminder</Text>
                <Text style={styles.scheduleDosage}>Take {schedule.dosage}</Text>
              </View>

              <Text style={styles.scheduleTime}>
                {formatTimeForDisplay(schedule.time)}
              </Text>
            </View>
          ))}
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
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    lineHeight: 32,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#f59e0b',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  batteryWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batteryBar: {
    width: 56,
    height: 24,
    backgroundColor: '#e2e8f0',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#10b981',
  },
  batteryCap: {
    width: 4,
    height: 10,
    backgroundColor: '#94a3b8',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    marginLeft: 2,
  },
  batteryFill: {
    height: '100%',
    backgroundColor: '#10b981',
  },
  batteryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  connectedText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 6,
  },
  disconnectedText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ef4444',
    marginBottom: 6,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  deviceName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#0f172a',
  },
  signalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  signalText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0056b2',
    marginLeft: 4,
  },
  dosageInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  doseBlock: {
    flex: 1,
  },
  dosageLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748b',
    marginBottom: 4,
  },
  dosageTime: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 16,
  },
  syncInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  syncText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#94a3b8',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButtonTextContainer: {
    flex: 1,
  },
  primaryButton: {
    backgroundColor: '#0056b2',
  },
  disabledButton: {
    opacity: 0.75,
  },
  primaryButtonTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  primaryButtonSubtitle: {
    fontSize: 13,
    color: '#dbeafe',
    marginTop: 2,
  },
  secondaryButton: {
    backgroundColor: '#e0f2fe',
  },
  secondaryButtonTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0056b2',
  },
  secondaryButtonSubtitle: {
    fontSize: 13,
    color: '#7dd3fc',
    marginTop: 2,
  },
  tertiaryButton: {
    backgroundColor: '#fff',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tertiaryButtonTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  tertiaryButtonSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 16,
  },
  scheduleCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },
  scheduleIconContainer: {
    backgroundColor: '#fef3c7',
    padding: 12,
    borderRadius: 12,
  },
  scheduleContent: {
    flex: 1,
  },
  scheduleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 2,
  },
  scheduleDosage: {
    fontSize: 12,
    color: '#64748b',
  },
  scheduleTime: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
});