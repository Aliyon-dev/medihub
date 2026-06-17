import { useState, useEffect, useRef } from 'react';
import { BleManager, Device, Characteristic } from 'react-native-ble-plx';
import { PermissionsAndroid, Platform } from 'react-native';
import { Buffer } from 'buffer';

// BLE Manager instance
const bleManager = new BleManager();

// UUIDs for the medication dispenser
const DISPENSER_SERVICE_UUID = '12345678-1234-1234-1234-1234567890ab';
const COMMAND_UUID = '12345678-1234-1234-1234-1234567890ac';
const TIME_SYNC_CHARACTERISTIC_UUID = '12345678-1234-1234-1234-1234567890ad'; // Current Time characteristic
const MEDICATION_SCHEDULE_UUID = '0000a3fe-0000-1000-8000-00805f9b34fb'; // Custom medication schedule characteristic

export interface MedicationSchedule {
  id: string;
  time: string;
  dosage: string;
}

export interface BleState {
  isScanning: boolean;
  devices: Device[];
  connectedDevice: Device | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'disconnecting';
}

export const useBle = () => {
  const [state, setState] = useState<BleState>({
    isScanning: false,
    devices: [],
    connectedDevice: null,
    isConnected: false,
    isLoading: false,
    error: null,
    connectionStatus: 'disconnected',
  });

  const deviceSubscriptionRef = useRef<any>(null);

  // Request Bluetooth permissions (Android 12+)
  const requestBluetoothPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const androidVersion = Platform.Version as number;
        if (androidVersion >= 31) {
          const result = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          ]);
          return (
            result['android.permission.BLUETOOTH_SCAN'] === 'granted' &&
            result['android.permission.BLUETOOTH_CONNECT'] === 'granted'
          );
        }
        return true;
      } catch (err) {
        console.error('Permission error:', err);
        return false;
      }
    }
    return true;
  };

  // Check Bluetooth state (Android requires manual user enable)
  const checkBluetoothState = async () => {
    try {
      // On Android, we can't programmatically enable Bluetooth
      // The user must do it manually through system settings
      return true;
    } catch (error) {
      return true; // Continue anyway
    }
  };

  // Start scanning for devices
  const startScan = async () => {
    try {
      const hasPermission = await requestBluetoothPermissions();
      if (!hasPermission) {
        setState((prev) => ({ ...prev, error: 'Bluetooth permissions denied' }));
        return;
      }

      const bluetoothReady = await checkBluetoothState();
      if (!bluetoothReady) {
        setState((prev) => ({ ...prev, error: 'Bluetooth not available. Please enable it in system settings.' }));
        return;
      }

      setState((prev) => ({
        ...prev,
        isScanning: true,
        error: null,
        devices: [],
      }));

      bleManager.startDeviceScan(
        null,
        { allowDuplicates: false },
        (error, device) => {
          if (error) {
            console.error('Scan error:', error.message);
            setState((prev) => ({
              ...prev,
              isScanning: false,
              error: error.message,
            }));
            return;
          }

          if (device && device.name && device.name.includes('ZAM_MED')) {
            setState((prev) => {
              const exists = prev.devices.find((d) => d.id === device.id);
              if (exists) {
                return prev;
              }
              return {
                ...prev,
                devices: [...prev.devices, device],
              };
            });
          }
        }
      );

      // Stop scanning after 15 seconds
      setTimeout(() => {
        bleManager.stopDeviceScan();
        setState((prev) => ({ ...prev, isScanning: false }));
      }, 15000);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error in startScan';
      console.error('StartScan error:', errorMsg);
      setState((prev) => ({
        ...prev,
        isScanning: false,
        error: errorMsg,
      }));
    }
  };

  // Stop scanning
  const stopScan = () => {
    try {
      bleManager.stopDeviceScan();
      setState((prev) => ({ ...prev, isScanning: false }));
    } catch (error) {
      console.error('Stop scan error:', error);
    }
  };

  // Connect to a device
  const connectToDevice = async (device: Device) => {
    setState((prev) => ({
      ...prev,
      isLoading: true,
      connectionStatus: 'connecting',
      error: null,
    }));

    try {
      const connectedDevice = await bleManager.connectToDevice(device.id);

      // Discover all services and characteristics
      await connectedDevice.discoverAllServicesAndCharacteristics();

      setState((prev) => ({
        ...prev,
        connectedDevice: connectedDevice,
        isConnected: true,
        connectionStatus: 'connected',
        isLoading: false,
        error: null,
      }));

      // Set up disconnection listener
      deviceSubscriptionRef.current = connectedDevice.onDisconnected(() => {
        setState((prev) => ({
          ...prev,
          connectedDevice: null,
          isConnected: false,
          connectionStatus: 'disconnected',
        }));
      });

      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Connection failed';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        connectionStatus: 'disconnected',
        error: errorMsg,
      }));
      return false;
    }
  };

  // Disconnect from device
  const disconnectFromDevice = async () => {
    if (!state.connectedDevice) return;

    setState((prev) => ({
      ...prev,
      connectionStatus: 'disconnecting',
    }));

    try {
      if (deviceSubscriptionRef.current) {
        deviceSubscriptionRef.current.remove();
      }
      await bleManager.cancelDeviceConnection(state.connectedDevice.id);
      setState((prev) => ({
        ...prev,
        connectedDevice: null,
        isConnected: false,
        connectionStatus: 'disconnected',
        error: null,
      }));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Disconnection failed';
      setState((prev) => ({
        ...prev,
        connectionStatus: 'disconnected',
        error: errorMsg,
      }));
    }
  };

  // Sync current time to device
  const syncTimeToDevice = async (): Promise<boolean> => {
    if (!state.connectedDevice || !state.isConnected) {
      setState((prev) => ({
        ...prev,
        error: 'Device not connected',
      }));
      return false;
    }

    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
    }));

    try {
      const now = new Date();
      
      // Create a buffer with the current time
      // Format: [year-2000, month(0-11), day, hour, minute, second, day_of_week(1-7)]
      const timeData = [
        now.getFullYear() - 2000,
        now.getMonth(),
        now.getDate(),
        now.getHours(),
        now.getMinutes(),
        now.getSeconds(),
        now.getDay() === 0 ? 7 : now.getDay(), // Convert Sunday (0) to 7
      ];

      // Convert to base64
      const timeString = String.fromCharCode(...timeData);
      const base64Time = btoa(timeString);

      // Write to time characteristic
      const characteristic = await state.connectedDevice.writeCharacteristicWithResponseForService(
        DISPENSER_SERVICE_UUID,
        TIME_SYNC_CHARACTERISTIC_UUID,
        base64Time
      );

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: null,
      }));

      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Time sync failed';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMsg,
      }));
      return false;
    }
  };

  // Sync medication schedule to device
  const syncScheduleToDevice = async (schedules: MedicationSchedule[]): Promise<boolean> => {
    if (!state.connectedDevice || !state.isConnected) {
      setState((prev) => ({
        ...prev,
        error: 'Device not connected',
      }));
      return false;
    }

    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
    }));

    try {
      // Format schedule data: JSON string encoded as base64
      const scheduleData = JSON.stringify(schedules);
      const base64Schedule = btoa(scheduleData);

      // Write to medication schedule characteristic
      await state.connectedDevice.writeCharacteristicWithResponseForService(
        DISPENSER_SERVICE_UUID,
        MEDICATION_SCHEDULE_UUID,
        base64Schedule
      );

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: null,
      }));

      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Schedule sync failed';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMsg,
      }));
      return false;
    }
  };

  // Send a custom message to the device
  const sendMessage = async (message: string): Promise<boolean> => {
    if (!state.connectedDevice || !state.isConnected) {
      setState((prev) => ({
        ...prev,
        error: 'Device not connected',
      }));
      return false;
    }

    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
    }));

    try {
      // Encode message as base64
     const base64Message = Buffer.from(message, 'utf8').toString('base64');

      // Write to medication schedule characteristic (reusing for custom messages)
      await state.connectedDevice.writeCharacteristicWithResponseForService(
        DISPENSER_SERVICE_UUID,
        // Assuming COMMAND_UUID is used for sending commands
        MEDICATION_SCHEDULE_UUID,
        base64Message
      );

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: null,
      }));

      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to send message';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMsg,
      }));
      return false;
    }
  };

  // Get device signal strength (RSSI)
  const getDeviceSignalStrength = async (device: Device): Promise<string> => {
    try {
      const rssiValue = await device.readRSSI();
      const rssi = typeof rssiValue === 'number' ? rssiValue : -90;
      if (rssi > -50) return 'Excellent';
      if (rssi > -60) return 'Very Good';
      if (rssi > -70) return 'Good';
      if (rssi > -80) return 'Fair';
      return 'Weak';
    } catch (error) {
      return 'Unknown';
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (deviceSubscriptionRef.current) {
        deviceSubscriptionRef.current.remove();
      }
    };
  }, []);

  return {
    // State
    ...state,
    
    // Actions
    startScan,
    stopScan,
    connectToDevice,
    disconnectFromDevice,
    syncTimeToDevice,
    syncScheduleToDevice,
    sendMessage,
    getDeviceSignalStrength,
  };
};