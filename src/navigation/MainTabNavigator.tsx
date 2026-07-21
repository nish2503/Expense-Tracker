import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DashboardScreen from '../features/transactions/screens/DashboardScreen';
import AddTransactionScreen from '../features/transactions/screens/AddTransactionScreen';
import HistoryScreen from '../features/transactions/screens/HistoryScreen';
import ProfileScreen from '../features/transactions/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const ICONS: Record<string, string> = {
  Dashboard: 'grid',
  Add: 'add-circle',
  History: 'time',
  Profile: 'person',
};

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const base = ICONS[route.name] ?? 'ellipse';
          const name = focused ? base : `${base}-outline`;
          return <Ionicons name={name} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#94A3B8',
        headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { color: '#1E293B', fontWeight: '700' },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Add" component={AddTransactionScreen} options={{ title: 'Add Transaction' }} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
