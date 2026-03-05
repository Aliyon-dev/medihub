import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import ConnectionScreen from '../screens/ConnectionScreen';
import SchedulesScreen from '../screens/SchedulesScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof MaterialIcons.glyphMap;

          if (route.name === 'Connection') {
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
      <Tab.Screen name="Connection" component={ConnectionScreen} />
      <Tab.Screen name="Schedules" component={SchedulesScreen} />
    </Tab.Navigator>
  );
}
