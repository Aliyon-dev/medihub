import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import DashboardScreen from '../screens/DashboardScreen';
import ConnectionScreen from '../screens/ConnectionScreen';
import SchedulesScreen from '../screens/SchedulesScreen';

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
          } else {
            iconName = 'error';
          }

          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#0056b2',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Connection" component={ConnectionScreen} />
      <Tab.Screen name="Schedules" component={SchedulesScreen} />
    </Tab.Navigator>
  );
}
