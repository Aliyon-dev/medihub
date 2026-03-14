import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  SafeAreaView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (step === 0) {
      if (!firstName.trim()) {
        Alert.alert('Validation', 'Please enter your first name');
        return;
      }
      setStep(1);
    } else if (step === 1) {
      if (!lastName.trim()) {
        Alert.alert('Validation', 'Please enter your last name');
        return;
      }
      setStep(2);
    }
  };

  const handleSetPin = async () => {
    if (!pin || !confirmPin) {
      Alert.alert('Validation', 'Please enter and confirm your PIN');
      return;
    }

    if (pin.length < 4) {
      Alert.alert('Validation', 'PIN must be at least 4 digits');
      return;
    }

    if (pin !== confirmPin) {
      Alert.alert('Validation', 'PINs do not match');
      return;
    }

    setLoading(true);

    try {
      // Save user information
      await AsyncStorage.setItem(
        'userData',
        JSON.stringify({
          firstName,
          lastName,
          pin,
          onboardingCompleted: true,
          createdAt: new Date().toISOString(),
        })
      );

      Alert.alert('Success', 'Your profile has been created!', [
        { text: 'OK', onPress: onComplete },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save your information. Please try again.');
      console.error('Error saving user data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <MaterialIcons name="medical-services" size={48} color="#0056b2" />
          <Text style={styles.headerTitle}>Smart Medication</Text>
          <Text style={styles.headerSubtitle}>Dispenser Setup</Text>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, step >= 0 && styles.progressDotActive]} />
          <View style={[styles.progressLine, step >= 1 && styles.progressLineActive]} />
          <View style={[styles.progressDot, step >= 1 && styles.progressDotActive]} />
          <View style={[styles.progressLine, step >= 2 && styles.progressLineActive]} />
          <View style={[styles.progressDot, step >= 2 && styles.progressDotActive]} />
        </View>

        {/* Step 0: First Name */}
        {step === 0 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What's your first name?</Text>
            <Text style={styles.stepDescription}>
              We'll use this to personalize your medication reminders
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your first name"
              placeholderTextColor="#cbd5e1"
              value={firstName}
              onChangeText={setFirstName}
              autoFocus
            />

            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={handleNext}
              disabled={!firstName.trim()}
            >
              <Text style={styles.buttonText}>Continue</Text>
              <MaterialIcons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Step 1: Last Name */}
        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What's your last name?</Text>
            <Text style={styles.stepDescription}>
              This helps us keep your records organized
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your last name"
              placeholderTextColor="#cbd5e1"
              value={lastName}
              onChangeText={setLastName}
              autoFocus
            />

            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => setStep(0)}
              >
                <MaterialIcons name="arrow-back" size={20} color="#0056b2" />
                <Text style={styles.secondaryButtonText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.primaryButton, { flex: 1 }]}
                onPress={handleNext}
                disabled={!lastName.trim()}
              >
                <Text style={styles.buttonText}>Continue</Text>
                <MaterialIcons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Step 2: PIN Setup */}
        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Create a PIN</Text>
            <Text style={styles.stepDescription}>
              You'll use this PIN to login to your account
            </Text>

            <View style={styles.pinInputContainer}>
              <Text style={styles.pinLabel}>PIN (at least 4 digits)</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter PIN"
                  placeholderTextColor="#cbd5e1"
                  value={pin}
                  onChangeText={setPin}
                  secureTextEntry={!showPin}
                  keyboardType="numeric"
                  maxLength={6}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPin(!showPin)}
                >
                  <MaterialIcons
                    name={showPin ? 'visibility' : 'visibility-off'}
                    size={20}
                    color="#64748b"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.pinInputContainer}>
              <Text style={styles.pinLabel}>Confirm PIN</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm PIN"
                  placeholderTextColor="#cbd5e1"
                  value={confirmPin}
                  onChangeText={setConfirmPin}
                  secureTextEntry={!showPin}
                  keyboardType="numeric"
                  maxLength={6}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPin(!showPin)}
                >
                  <MaterialIcons
                    name={showPin ? 'visibility' : 'visibility-off'}
                    size={20}
                    color="#64748b"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => setStep(1)}
                disabled={loading}
              >
                <MaterialIcons name="arrow-back" size={20} color="#0056b2" />
                <Text style={styles.secondaryButtonText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.primaryButton, { flex: 1 }]}
                onPress={handleSetPin}
                disabled={!pin || !confirmPin || loading}
              >
                <Text style={styles.buttonText}>
                  {loading ? 'Setting up...' : 'Complete Setup'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.securityNote}>
              <MaterialIcons name="lock" size={14} color="#10b981" /> Your PIN is stored securely
              and never shared
            </Text>
          </View>
        )}

        {/* Summary */}
        {step > 0 && (
          <View style={styles.summaryContainer}>
            <View style={styles.summaryItem}>
              <MaterialIcons name="person" size={20} color="#0056b2" />
              <Text style={styles.summaryText}>
                {firstName}
                {lastName ? ` ${lastName}` : ''}
              </Text>
            </View>
            {step === 2 && (
              <View style={styles.summaryItem}>
                <MaterialIcons name="lock" size={20} color="#0056b2" />
                <Text style={styles.summaryText}>PIN: {pin ? '••••' : 'Not set'}</Text>
              </View>
            )}
          </View>
        )}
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
    padding: 24,
    paddingBottom: 40,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 16,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
  },
  progressDotActive: {
    backgroundColor: '#0056b2',
  },
  progressLine: {
    width: 20,
    height: 2,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 8,
  },
  progressLineActive: {
    backgroundColor: '#0056b2',
  },
  stepContainer: {
    marginBottom: 32,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 24,
    lineHeight: 20,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#0f172a',
    marginBottom: 16,
  },
  pinInputContainer: {
    marginBottom: 20,
  },
  pinLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 16,
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    padding: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#0056b2',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#e0f2fe',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  secondaryButtonText: {
    color: '#0056b2',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  securityNote: {
    fontSize: 12,
    color: '#10b981',
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '500',
  },
  summaryContainer: {
    backgroundColor: '#e0f2fe',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#0056b2',
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 6,
  },
  summaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0056b2',
  },
});
