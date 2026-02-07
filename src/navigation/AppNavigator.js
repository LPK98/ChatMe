/**
 * AppNavigator
 *
 * Root navigation controller for ChatMe.
 * Listens to Firebase auth state changes to determine which screens to show:
 * - Not authenticated: Login and Register screens (auth stack)
 * - Authenticated: Chat screen
 * - Loading: Splash/loading screen while auth state resolves
 */

import React, { useState, useEffect } from "react";
import { View, ActivityIndicator, StyleSheet, Image, Text } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";

// Import screens
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ChatScreen from "../screens/ChatScreen";

// Create the navigation stack
const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const [user, setUser] = useState(null); // Current authenticated user
  const [loading, setLoading] = useState(true); // Auth state loading flag

  /**
   * Listen to Firebase auth state changes.
   * Sets the user when authenticated, null when not.
   * Sets loading to false once the initial auth state is resolved.
   */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Cleanup: unsubscribe from auth listener on unmount
    return () => unsubscribe();
  }, []);

  // Show a loading/splash screen while auth state is being determined
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Image
          source={require("../../assets/logo.png")}
          style={styles.loadingLogo}
          resizeMode="contain"
        />
        <Text style={styles.loadingTitle}>ChatMe</Text>
        <ActivityIndicator
          size="large"
          color="#6C63FF"
          style={styles.spinner}
        />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false, // We use custom headers
          contentStyle: { backgroundColor: "#FFFFFF" },
          animation: "fade",
        }}
      >
        {user ? (
          // Authenticated: Show Chat screen
          <Stack.Screen name="Chat" component={ChatScreen} />
        ) : (
          // Not authenticated: Show Login and Register screens
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ animation: "slide_from_right" }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  loadingLogo: {
    width: 100,
    height: 100,
    marginBottom: 12,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#6C63FF",
    marginBottom: 20,
  },
  spinner: {
    marginTop: 10,
  },
});

export default AppNavigator;
