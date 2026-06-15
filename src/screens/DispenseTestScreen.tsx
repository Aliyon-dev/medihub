import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBleContext } from '../context/BleContext';

const SERVOS = [
  { id: 1, label: 'Servo 1', command: 'DISPENSE_1', color: '#0056b2', bg: '#e0f2fe' },
  { id: 2, label: 'Servo 2', command: 'DISPENSE_2', color: '#7c3aed', bg: '#ede9fe' },
  { id: 3, label: 'Servo 3', command: 'DISPENSE_3', color: '#059669', bg: '#d1fae5' },
  { id: 4, label: 'Servo 4', command: 'DISPENSE_4', color: '#d97706', bg: '#fef3c7' },
];

export default function DispenseTestScreen() {
  const ble = useBleContext();
  const [loading, setLoading] = useState<number | null>(null);
  const [lastFired, setLastFired] = useState<number | null>(null);

  const handleDispense = async (servo: (typeof SERVOS)[number]) => {
    if (!ble.isConnected) {
      Alert.alert('Not Connected', 'Connect to the dispenser before testing.');
      return;
    }

    setLoading(servo.id);
    const success = await ble.sendMessage(servo.command);
    setLoading(null);

    if (success) {
      setLastFired(servo.id);
      setTimeout(() => setLastFired(null), 1500);
    } else {
      Alert.alert('Send Failed', ble.error || 'Could not send command to device.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <MaterialIcons name="build" size={28} color="#0056b2" />
          <Text style={styles.headerTitle}>Dispense Test</Text>
        </View>

        <View style={styles.statusRow}>
          <MaterialIcons
            name={ble.isConnected ? 'check-circle' : 'error'}
            size={16}
            color={ble.isConnected ? '#10b981' : '#ef4444'}
          />
          <Text style={[styles.statusText, { color: ble.isConnected ? '#10b981' : '#ef4444' }]}>
            {ble.isConnected ? `Connected — ${ble.connectedDevice?.name ?? 'Device'}` : 'No device connected'}
          </Text>
        </View>

        <Text style={styles.hint}>Tap a servo to send the dispense signal to the ESP.</Text>

        <View style={styles.grid}>
          {SERVOS.map((servo) => {
            const isLoading = loading === servo.id;
            const isFired = lastFired === servo.id;

            return (
              <TouchableOpacity
                key={servo.id}
                style={[
                  styles.card,
                  { borderColor: isFired ? servo.color : '#e2e8f0' },
                  isFired && { backgroundColor: servo.bg },
                  (!ble.isConnected || (loading !== null && !isLoading)) && styles.cardDisabled,
                ]}
                onPress={() => handleDispense(servo)}
                activeOpacity={0.8}
                disabled={!ble.isConnected || loading !== null}
              >
                <View style={[styles.iconContainer, { backgroundColor: servo.bg }]}>
                  {isLoading ? (
                    <ActivityIndicator size="small" color={servo.color} />
                  ) : (
                    <MaterialIcons
                      name={isFired ? 'check-circle' : 'settings'}
                      size={32}
                      color={servo.color}
                    />
                  )}
                </View>

                <Text style={[styles.servoLabel, { color: servo.color }]}>{servo.label}</Text>

                <Text style={styles.commandLabel}>{servo.command}</Text>

                <View style={[styles.dispenseButton, { backgroundColor: servo.color }]}>
                  <Text style={styles.dispenseButtonText}>
                    {isLoading ? 'Sending…' : isFired ? 'Sent!' : 'Dispense'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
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
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  hint: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  card: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    gap: 10,
  },
  cardDisabled: {
    opacity: 0.5,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servoLabel: {
    fontSize: 17,
    fontWeight: '700',
  },
  commandLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
    letterSpacing: 0.5,
  },
  dispenseButton: {
    width: '100%',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  dispenseButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
