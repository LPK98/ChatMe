/**
 * Authentication Utility Functions
 *
 * Provides helper functions for user registration, login, and logout
 * using Firebase Authentication with email/password.
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";

/**
 * Register a new user with email and password
 * @param {string} email - User's email address
 * @param {string} password - User's chosen password
 * @returns {Promise<UserCredential>} Firebase user credential
 */
export const registerUser = async (email, password) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    return userCredential;
  } catch (error) {
    // Provide user-friendly error messages
    switch (error.code) {
      case "auth/email-already-in-use":
        throw new Error(
          "This email is already registered. Please login instead.",
        );
      case "auth/invalid-email":
        throw new Error("Please enter a valid email address.");
      case "auth/weak-password":
        throw new Error("Password should be at least 6 characters long.");
      default:
        throw new Error("Registration failed. Please try again.");
    }
  }
};

/**
 * Login an existing user with email and password
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @returns {Promise<UserCredential>} Firebase user credential
 */
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    return userCredential;
  } catch (error) {
    // Provide user-friendly error messages
    switch (error.code) {
      case "auth/invalid-email":
        throw new Error("Please enter a valid email address.");
      case "auth/user-not-found":
        throw new Error("No account found with this email. Please register.");
      case "auth/wrong-password":
        throw new Error("Incorrect password. Please try again.");
      case "auth/invalid-credential":
        throw new Error("Invalid email or password. Please try again.");
      case "auth/too-many-requests":
        throw new Error("Too many failed attempts. Please try again later.");
      default:
        throw new Error("Login failed. Please try again.");
    }
  }
};

/**
 * Sample test user accounts for development/testing
 */
export const TEST_USERS = [
  { email: "alice@chatme.test", password: "Test@123" },
  { email: "bob@chatme.test", password: "Test@123" },
];

/**
 * Create sample test user accounts in Firebase Auth
 * Silently skips if accounts already exist
 * @returns {Promise<{created: string[], existing: string[]}>}
 */
export const setupTestUsers = async () => {
  const created = [];
  const existing = [];

  for (const user of TEST_USERS) {
    try {
      await createUserWithEmailAndPassword(auth, user.email, user.password);
      created.push(user.email);
      // Sign out so the caller can choose which account to use
      await signOut(auth);
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        existing.push(user.email);
      } else {
        console.warn(`Failed to create ${user.email}:`, error.message);
      }
    }
  }

  return { created, existing };
};

/**
 * Logout the currently authenticated user
 * @returns {Promise<void>}
 */
export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    throw new Error("Logout failed. Please try again.");
  }
};
