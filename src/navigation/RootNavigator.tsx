import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { MainTabNavigator } from './MainTabNavigator';
import LoginScreen from '../features/auth/screens/LoginScreen';

export function RootNavigator() {
  const { user, initializing } = useAuth(); // listens to Firebase auth state

  if (initializing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabNavigator /> : <LoginScreen />}
    </NavigationContainer>
  );
  // When Firebase sign-in succeeds: onAuthStateChanged fires → user state
  // updates → component re-renders → MainTabNavigator replaces LoginScreen.
  // No manual navigation.navigate() needed.
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F1F5F9' },
});
