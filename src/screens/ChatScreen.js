/**
 * ChatScreen
 *
 * The main chat room screen. Displays messages in real-time from
 * the Firestore 'messages' collection using onSnapshot listener.
 * Supports text, image, and voice (audio) messages.
 * Includes a header with the app name and a logout button.
 */

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "../firebase/firebaseConfig";
import { logoutUser } from "../utils/auth";
import MessageBubble from "../components/MessageBubble";
import ChatInput from "../components/ChatInput";

const ChatScreen = () => {
  const [messages, setMessages] = useState([]);
  const flatListRef = useRef(null);

  // Get current user info
  const currentUser = auth.currentUser;

  /**
   * Set up real-time Firestore listener for the 'messages' collection.
   * Messages are ordered by timestamp in ascending order.
   * The listener is cleaned up when the component unmounts.
   */
  useEffect(() => {
    const messagesRef = collection(db, "messages");
    const q = query(messagesRef, orderBy("timestamp", "asc"));

    // Subscribe to real-time updates
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const messageList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMessages(messageList);
      },
      (error) => {
        console.error("Error listening to messages:", error);
      },
    );

    // Cleanup: unsubscribe from Firestore listener on unmount
    return () => unsubscribe();
  }, []);

  /**
   * Send a text message to Firestore.
   * Follows the updated data model: type, text, mediaUrl, senderId, senderEmail, timestamp
   * @param {string} text - The message text to send
   */
  const handleSendText = async (text) => {
    try {
      await addDoc(collection(db, "messages"), {
        type: "text",
        text: text,
        mediaUrl: null,
        senderId: currentUser.uid,
        senderEmail: currentUser.email,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error sending text message:", error);
      Alert.alert("Error", "Failed to send message. Please try again.");
    }
  };

  /**
   * Send an image message to Firestore.
   * The image file is already uploaded to Firebase Storage;
   * only the download URL is stored in Firestore.
   * @param {string} mediaUrl - Firebase Storage download URL
   */
  const handleSendImage = async (mediaUrl) => {
    try {
      await addDoc(collection(db, "messages"), {
        type: "image",
        text: null,
        mediaUrl: mediaUrl,
        senderId: currentUser.uid,
        senderEmail: currentUser.email,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error sending image message:", error);
      Alert.alert("Error", "Failed to send image. Please try again.");
    }
  };

  /**
   * Send a voice/audio message to Firestore.
   * The audio file is already uploaded to Firebase Storage;
   * only the download URL is stored in Firestore.
   * @param {string} mediaUrl - Firebase Storage download URL
   */
  const handleSendAudio = async (mediaUrl) => {
    try {
      await addDoc(collection(db, "messages"), {
        type: "audio",
        text: null,
        mediaUrl: mediaUrl,
        senderId: currentUser.uid,
        senderEmail: currentUser.email,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error sending audio message:", error);
      Alert.alert("Error", "Failed to send voice message. Please try again.");
    }
  };

  /**
   * Handle logout button press.
   * Confirms with the user before signing out.
   */
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logoutUser();
            // Navigation back to Login is handled by AppNavigator's auth state listener
          } catch (error) {
            Alert.alert("Error", error.message);
          }
        },
      },
    ]);
  };

  /**
   * Render a single message item in the FlatList.
   * Passes type and mediaUrl to MessageBubble for multi-type rendering.
   */
  const renderMessage = ({ item }) => (
    <MessageBubble
      text={item.text}
      type={item.type || "text"}
      mediaUrl={item.mediaUrl}
      senderEmail={item.senderEmail}
      isCurrentUser={item.senderId === currentUser?.uid}
      timestamp={item.timestamp}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ChatMe</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          // Auto-scroll to bottom when new messages arrive
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          // Show empty state when no messages
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No messages yet.</Text>
              <Text style={styles.emptySubtext}>
                Be the first to say hello! 👋
              </Text>
            </View>
          }
        />

        {/* Enhanced Chat Input with image & voice support */}
        <ChatInput
          onSendText={handleSendText}
          onSendImage={handleSendImage}
          onSendAudio={handleSendAudio}
        />
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 54 : 40,
    paddingBottom: 12,
    backgroundColor: "#6C63FF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  logoutButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    flexGrow: 1,
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: "#888",
    fontWeight: "500",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#AAA",
    marginTop: 8,
  },
});

export default ChatScreen;
