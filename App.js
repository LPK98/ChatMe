/**
 * ChatMe - Real-Time Chat Application
 *
 * Entry point of the application.
 * Renders the AppNavigator which handles authentication state
 * and screen routing.
 *
 * Tagline: Let's talk…
 */

import React from "react";
import { StatusBar } from "expo-status-bar";
import AppNavigator from "./src/navigation/AppNavigator";

export default function App() {
  return (
    <>
      {/* Light-content status bar for purple header */}
      <StatusBar style="auto" />
      <AppNavigator />
    </>
  );
}
