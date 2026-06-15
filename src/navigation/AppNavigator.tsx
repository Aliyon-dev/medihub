import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import DashboardScreen from '../screens/DashboardScreen';
import ConnectionScreen from '../screens/ConnectionScreen';
import SchedulesScreen from '../screens/SchedulesScreen';
import DispenseTestScreen from '../screens/DispenseTestScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof MaterialIcons.glyphMap;

          if (route.name === 'Dashboard') {
            iconName = 'dashboard';
          } else if (route.name === 'Connection') {
            iconName = 'link';
          } else if (route.name === 'Schedules') {
            iconName = 'calendar-today';
          } else if (route.name === 'Test') {
            iconName = 'build';
          } else {
            iconName = 'error';
          }

          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#006AFF',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          position: 'absolute',
          bottom: 24,
          marginHorizontal: '5%',
          alignSelf: 'center',
          left: 0,
          right: 0,
          backgroundColor: '#FFFFFF',
          borderRadius: 100,
          paddingBottom: 24,
          paddingTop: 8,
          height: 70,
          borderTopWidth: 0,
          width: '90%',
          elevation: 0,
          shadowColor: 'grey',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.03,
          shadowRadius: 2,
        },
        tabBarItemStyle: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: -2,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Connection" component={ConnectionScreen} />
      <Tab.Screen name="Schedules" component={SchedulesScreen} />
      <Tab.Screen name="Test" component={DispenseTestScreen} options={{ title: 'Test' }} />
    </Tab.Navigator>
  );
}
