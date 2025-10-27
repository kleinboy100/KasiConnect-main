import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
  Modal,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { auth, db } from "../firebaseConfig";
import Header from "./header";
import AsyncStorage from "@react-native-async-storage/async-storage"; // Corrected import

const categoryIcons = {
  "Food and Catering": require("../assets/images/Food.jpg"),
  "Hair and Beauty": require("../assets/images/hair.jpg"),
  "Domestic Help": require("../assets/images/domestic.jpg"),
  "Tutor": require("../assets/images/tutor.jpg"),
  "Events": require("../assets/images/events.jpg"),
  "Maintenance": require("../assets/images/maintenance.jpg"),
  "Plumbing": require("../assets/images/maintenance.jpg"),
};

const categoryEmojis = {
  "Food and Catering": "🍽️",
  "Hair and Beauty": "💇",
  "Domestic Help": "🧹",
  "Tutor": "📚",
  "Events": "🎉",
  "Maintenance": "🔧",
  "Plumbing": "🔧",
};

export default function CategoryScreen() {
  const params = useLocalSearchParams() as { category?: string };
  const categoryName = (params?.category ?? "Service").toString();
  const router = useRouter();

  // State Management
  const [selectedDate, setSelectedDate] = useState("Choose date");
  const [selectedTime, setSelectedTime] = useState("Choose time");
  const [selectedLocation, setSelectedLocation] = useState("Choose location");
  const [loading, setLoading] = useState(false);

  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [timeModalVisible, setTimeModalVisible] = useState(false);
  const [locationModalVisible, setLocationModalVisible] = useState(false);

  // Data Arrays
  const dates = ["2025-10-25", "2025-10-26", "2025-10-27", "2025-10-28", "2025-10-29"];
  const times = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];
  const locations = ["Downtown", "Suburbs", "Mall Area", "Residential", "Industrial"];

  // Send Request Handler with Firestore Integration
  const handleSendRequest = async () => {
    if (
      selectedDate === "Choose date" ||
      selectedTime === "Choose time" ||
      selectedLocation === "Choose location"
    ) {
      Alert.alert(
        "Missing Information",
        "Please select date, time, and location before sending your request."
      );
      return;
    }

    try {
      setLoading(true);

      const currentUser = auth.currentUser;
      if (!currentUser) {
        Alert.alert("Authentication Error", "You must be logged in to send a request");
        router.replace("/login");
        return;
      }

      // Create unique request ID
      const requestId = `${currentUser.uid}_${Date.now()}`;

      // Prepare request data
      const requestData = {
        requestId: requestId,
        userId: currentUser.uid,
        userName: currentUser.displayName || "User",
        userEmail: currentUser.email || "",
        category: categoryName,
        date: selectedDate,
        time: selectedTime,
        location: selectedLocation,
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Save to local storage
      const allRequestsString = await AsyncStorage.getItem('serviceRequests');
      const allRequests = allRequestsString ? JSON.parse(allRequestsString) : [];
      allRequests.push(requestData);
      await AsyncStorage.setItem('serviceRequests', JSON.stringify(allRequests));

      // Clear selections
      setSelectedDate("Choose date");
      setSelectedTime("Choose time");
      setSelectedLocation("Choose location");

      // Show success message
      Alert.alert(
        "✅ Request Submitted Successfully",
        `Your request for ${categoryName} on ${selectedDate} at ${selectedTime} has been sent!`,
        [
          {
            text: "OK",
            onPress: () => router.push("/"),
          },
        ]
      );
    } catch (error: any) {
      console.error("Error saving request:", error);
      Alert.alert(
        "Error",
        error.message || "Failed to submit your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Main App Header */}
      <Header />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Service Card */}
        <View style={styles.serviceCard}>
          {/* Icon/Image */}
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="wrench" size={64} color="#1A5276" />
          </View>

          {/* Service Name */}
          <Text style={styles.serviceName}>{categoryName}</Text>

          {/* Dropdown Selectors */}
          <View style={styles.selectorsContainer}>
            {/* Date Selector */}
            <TouchableOpacity
              style={styles.selector}
              onPress={() => setDateModalVisible(true)}
            >
              <Ionicons name="calendar" size={18} color="#666" style={styles.selectorIcon} />
              <Text style={styles.selectorText}>{selectedDate}</Text>
              <Ionicons name="chevron-down" size={18} color="#666" />
            </TouchableOpacity>

            {/* Time Selector */}
            <TouchableOpacity
              style={styles.selector}
              onPress={() => setTimeModalVisible(true)}
            >
              <Ionicons name="time" size={18} color="#666" style={styles.selectorIcon} />
              <Text style={styles.selectorText}>{selectedTime}</Text>
              <Ionicons name="chevron-down" size={18} color="#666" />
            </TouchableOpacity>

            {/* Location Selector */}
            <TouchableOpacity
              style={styles.selector}
              onPress={() => setLocationModalVisible(true)}
            >
              <Ionicons name="location" size={18} color="#666" style={styles.selectorIcon} />
              <Text style={styles.selectorText}>{selectedLocation}</Text>
              <Ionicons name="chevron-down" size={18} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Send Request Button */}
          <TouchableOpacity
            style={[styles.requestBtn, loading && styles.requestBtnDisabled]}
            onPress={handleSendRequest}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.requestBtnText}>Send Request</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Date Picker Modal */}
      <Modal
        visible={dateModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDateModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date</Text>
              <TouchableOpacity onPress={() => setDateModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={dates}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalOption}
                  onPress={() => {
                    setSelectedDate(item);
                    setDateModalVisible(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal
        visible={timeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setTimeModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Time</Text>
              <TouchableOpacity onPress={() => setTimeModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={times}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalOption}
                  onPress={() => {
                    setSelectedTime(item);
                    setTimeModalVisible(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Location Picker Modal */}
      <Modal
        visible={locationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLocationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Location</Text>
              <TouchableOpacity onPress={() => setLocationModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={locations}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalOption}
                  onPress={() => {
                    setSelectedLocation(item);
                    setLocationModalVisible(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity onPress={() => router.push("/")} style={styles.navItem}>
          <Ionicons name="home" size={24} color="#1A5276" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push("/profile")} style={styles.navItem}>
          <Ionicons name="person" size={24} color="#999" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f5f5" },

  container: {
    paddingBottom: 100,
  },

  serviceCard: {
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginTop: 20,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    elevation: 3,
  },

  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: "#ecf0f1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  serviceName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0b3b55",
    marginBottom: 20,
    textAlign: "center",
  },

  selectorsContainer: {
    width: "100%",
    marginBottom: 20,
  },

  selector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
  },

  selectorIcon: {
    marginRight: 10,
  },

  selectorText: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },

  requestBtn: {
    width: "100%",
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },

  requestBtnDisabled: {
    backgroundColor: "#a5d6a7",
    opacity: 0.7,
  },

  requestBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },

  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#e0e0e0",
    height: 60,
    justifyContent: "space-around",
    alignItems: "center",
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "80%",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },

  modalOption: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderColor: "#e0e0e0",
  },

  modalOptionText: {
    fontSize: 16,
    color: "#333",
  },
});