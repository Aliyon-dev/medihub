import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBle, MedicationSchedule } from '../useBle';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SchedulesScreen() {
  const ble = useBle();
  const [schedules, setSchedules] = useState<MedicationSchedule[]>([
    { id: '1', time: '08:00', dosage: '500mg' },
    { id: '2', time: '12:30', dosage: '250mg' },
    { id: '3', time: '18:00', dosage: '1000mg' },
  ]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTime, setFormTime] = useState('');
  const [formDosage, setFormDosage] = useState('');

  const handleAddSchedule = () => {
    setEditingId(null);
    setFormTime('');
    setFormDosage('');
    setModalVisible(true);
  };

  const handleEditSchedule = (schedule: MedicationSchedule) => {
    setEditingId(schedule.id);
    setFormTime(schedule.time);
    setFormDosage(schedule.dosage);
    setModalVisible(true);
  };

  const handleSaveSchedule = () => {
    if (!formTime || !formDosage) {
      Alert.alert('Validation', 'Please fill in all fields');
      return;
    }

    if (editingId) {
      // Update existing
      setSchedules(
        schedules.map((s) =>
          s.id === editingId ? { ...s, time: formTime, dosage: formDosage } : s
        )
      );
    } else {
      // Add new
      setSchedules([
        ...schedules,
        {
          id: Date.now().toString(),
          time: formTime,
          dosage: formDosage,
        },
      ]);
    }

    setModalVisible(false);
  };

  const handleDeleteSchedule = (id: string) => {
    Alert.alert('Delete Schedule', 'Are you sure you want to delete this schedule?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: () => {
          setSchedules(schedules.filter((s) => s.id !== id));
        },
        style: 'destructive',
      },
    ]);
  };

  const handleSyncToDevice = async () => {
    if (!ble.isConnected) {
      Alert.alert('Not Connected', 'Please connect to a device first');
      return;
    }

    const success = await ble.syncScheduleToDevice(schedules);
    if (success) {
      Alert.alert('Success', 'Schedules synced to device successfully');
    } else {
      Alert.alert('Sync Failed', ble.error || 'Failed to sync schedules');
    }
  };

  const formatTimeDisplay = (time: string): string => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>My Medication</Text>
          <Text style={styles.headerTitle}>Schedule</Text>
          <Text style={styles.headerSubtitle}>Daily dosage routine</Text>
        </View>
        <View
          style={[
            styles.connectionBadge,
            ble.isConnected ? styles.connectionBadgeConnected : styles.connectionBadgeDisconnected,
          ]}
        >
          <View
            style={[
              styles.connectionDot,
              ble.isConnected ? styles.connectionDotActive : styles.connectionDotInactive,
            ]}
          />
          <Text
            style={[
              styles.connectionBadgeText,
              ble.isConnected
                ? styles.connectionBadgeTextConnected
                : styles.connectionBadgeTextDisconnected,
            ]}
            numberOfLines={1}
          >
            {ble.isConnected
              ? `CONNECTED TO ${ble.connectedDevice?.name || 'ZAM_MED_01'}`
              : 'NOT CONNECTED'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Alarm List */}
        <View style={styles.alarmsList}>
          {schedules && schedules.length > 0 ? (
            schedules.map((schedule) => (
              <View key={schedule.id} style={styles.alarmCard}>
                <View style={styles.alarmInfo}>
                  <View style={styles.alarmIconContainer}>
                    <MaterialIcons name="alarm" size={32} color="#0056b2" />
                  </View>
                  <View>
                    <Text style={styles.alarmTime}>{formatTimeDisplay(schedule.time)}</Text>
                    <Text style={styles.alarmDosage}>{schedule.dosage}</Text>
                  </View>
                </View>
                <View style={styles.alarmActions}>
                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => handleEditSchedule(schedule)}
                  >
                    <MaterialIcons name="edit" size={20} color="#0056b2" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => handleDeleteSchedule(schedule.id)}
                  >
                    <MaterialIcons name="delete" size={20} color="#d32f2f" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <MaterialIcons name="schedule" size={48} color="#cbd5e1" />
              <Text style={styles.emptyStateText}>No schedules yet</Text>
            </View>
          )}

          {/* Add New Alarm Button */}
          <TouchableOpacity style={styles.addAlarmButton} onPress={handleAddSchedule}>
            <MaterialIcons name="add" size={24} color="#0056b2" />
            <Text style={styles.addAlarmText}>Add New Alarm</Text>
          </TouchableOpacity>
        </View>

        {/* Sync Button */}
        <View style={styles.syncButtonContainer}>
          <TouchableOpacity
            style={[styles.syncButton, !ble.isConnected && styles.syncButtonDisabled]}
            onPress={handleSyncToDevice}
            disabled={!ble.isConnected || ble.isLoading}
          >
            {ble.isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <MaterialIcons name="sync" size={20} color="#fff" />
            )}
            <Text style={styles.syncButtonText}>
              {ble.isLoading ? 'Syncing...' : 'Sync to Device'}
            </Text>
          </TouchableOpacity>
          {!ble.isConnected && (
            <Text style={styles.syncHelpText}>Connect to a device to sync schedules</Text>
          )}
          {ble.error && <Text style={styles.errorText}>{ble.error}</Text>}
        </View>
      </ScrollView>

      {/* Add/Edit Schedule Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Edit Schedule' : 'Add New Schedule'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalForm}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Time (HH:MM)</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="08:00"
                  placeholderTextColor="#cbd5e1"
                  value={formTime}
                  onChangeText={setFormTime}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Dosage</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="500mg"
                  placeholderTextColor="#cbd5e1"
                  value={formDosage}
                  onChangeText={setFormDosage}
                />
              </View>

              <TouchableOpacity style={styles.submitButton} onPress={handleSaveSchedule}>
                <Text style={styles.submitButtonText}>Save Schedule</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7f8',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0056b2',
    lineHeight: 34,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    gap: 6,
  },
  connectionBadgeConnected: {
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
  },
  connectionBadgeDisconnected: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  connectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  connectionDotActive: {
    backgroundColor: '#22c55e',
  },
  connectionDotInactive: {
    backgroundColor: '#d32f2f',
  },
  connectionBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  connectionBadgeTextConnected: {
    color: '#15803d',
  },
  connectionBadgeTextDisconnected: {
    color: '#b91c1c',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  alarmsList: {
    gap: 16,
  },
  alarmCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  alarmInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  alarmIconContainer: {
    backgroundColor: '#e6f0fa',
    padding: 16,
    borderRadius: 16,
  },
  alarmTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
    marginBottom: 4,
  },
  alarmDosage: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0056b2',
  },
  alarmActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#cbd5e1',
    marginTop: 12,
    fontWeight: '500',
  },
  addAlarmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 20,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
    borderRadius: 20,
    marginTop: 8,
  },
  addAlarmText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0056b2',
  },
  syncButtonContainer: {
    marginTop: 32,
    gap: 8,
  },
  syncButton: {
    backgroundColor: '#0056b2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
    borderRadius: 16,
    shadowColor: '#0056b2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  syncButtonDisabled: {
    opacity: 0.6,
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  syncHelpText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#94a3b8',
  },
  errorText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#d32f2f',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  modalForm: {
    gap: 16,
  },
  formGroup: {
    gap: 8,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  formInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0f172a',
  },
  submitButton: {
    backgroundColor: '#0056b2',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
