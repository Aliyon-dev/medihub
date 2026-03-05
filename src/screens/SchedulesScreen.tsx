import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function SchedulesScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>My Medication</Text>
          <Text style={styles.headerTitle}>Schedule</Text>
          <Text style={styles.headerSubtitle}>Daily dosage routine</Text>
        </View>
        <View style={styles.connectionBadge}>
          <View style={styles.connectionDot} />
          <Text style={styles.connectionBadgeText}>CONNECTED TO ZAM_MED_01</Text>
        </View>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Alarm List */}
        <View style={styles.alarmsList}>
          {/* Alarm Card 1 */}
          <View style={styles.alarmCard}>
            <View style={styles.alarmInfo}>
              <View style={styles.alarmIconContainer}>
                <MaterialIcons name="alarm" size={32} color="#0056b2" />
              </View>
              <View>
                <Text style={styles.alarmTime}>08:00 AM</Text>
                <Text style={styles.alarmDosage}>500mg</Text>
              </View>
            </View>
            <View style={styles.alarmActions}>
              <TouchableOpacity style={styles.iconButton}>
                <MaterialIcons name="edit" size={20} color="#94a3b8" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <MaterialIcons name="delete" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Alarm Card 2 */}
          <View style={styles.alarmCard}>
            <View style={styles.alarmInfo}>
              <View style={styles.alarmIconContainer}>
                <MaterialIcons name="alarm" size={32} color="#0056b2" />
              </View>
              <View>
                <Text style={styles.alarmTime}>12:30 PM</Text>
                <Text style={styles.alarmDosage}>250mg</Text>
              </View>
            </View>
            <View style={styles.alarmActions}>
              <TouchableOpacity style={styles.iconButton}>
                <MaterialIcons name="edit" size={20} color="#94a3b8" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <MaterialIcons name="delete" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Alarm Card 3 */}
          <View style={styles.alarmCard}>
            <View style={styles.alarmInfo}>
              <View style={styles.alarmIconContainer}>
                <MaterialIcons name="alarm" size={32} color="#0056b2" />
              </View>
              <View>
                <Text style={styles.alarmTime}>06:00 PM</Text>
                <Text style={styles.alarmDosage}>1000mg</Text>
              </View>
            </View>
            <View style={styles.alarmActions}>
              <TouchableOpacity style={styles.iconButton}>
                <MaterialIcons name="edit" size={20} color="#94a3b8" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <MaterialIcons name="delete" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Add New Alarm Button */}
          <TouchableOpacity style={styles.addAlarmButton}>
            <MaterialIcons name="add" size={24} color="#94a3b8" />
            <Text style={styles.addAlarmText}>Add New Alarm</Text>
          </TouchableOpacity>
        </View>

        {/* Sync Button */}
        <View style={styles.syncButtonContainer}>
          <TouchableOpacity style={styles.syncButton}>
            <MaterialIcons name="sync" size={20} color="#fff" />
            <Text style={styles.syncButtonText}>Sync to Device</Text>
          </TouchableOpacity>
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
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    gap: 6,
  },
  connectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22c55e',
  },
  connectionBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#15803d',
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
    color: '#94a3b8',
  },
  syncButtonContainer: {
    marginTop: 32,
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
  syncButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
