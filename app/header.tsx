import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  SafeAreaView,
  TouchableWithoutFeedback,
} from "react-native";
import { useAuth } from "./lib/AuthContext";
import { Ionicons } from "@expo/vector-icons";

// The logo import is no longer needed
// const logo = require("../assets/images/logo.jpg"); 

export default function Header() {
  const { user, logout } = useAuth();
  const [isSidebarVisible, setSidebarVisible] = useState(false);
  const router = useRouter();

  const navigateAndClose = (path: string) => {
    setSidebarVisible(false);
    router.push(path);
  };

  return (
    <View>
      {/* Main Header */}
      <View style={styles.headerContainer}>
        {/* Left Side: Logo and tagline */}
        <View style={styles.leftSide}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>
              <Text style={styles.logoTextBold}>Kasi</Text>Connect
            </Text>
            <Image
              source={require("../assets/images/circles.png")}
              style={styles.logoImage}
            />
          </View>
          <Text style={styles.tagline}>
            <Text style={styles.taglineWord}>Convenience</Text>
            <Text style={styles.taglinePipe}> | </Text>
            <Text style={styles.taglineWord}>Resilience</Text>
            <Text style={styles.taglinePipe}> | </Text>
            <Text style={styles.taglineWord}>Local</Text>
          </Text>
        </View>

        {/* Right Side: Auth and Profile */}
        <View style={styles.rightSide}>
          {user && (
            <>
              <TouchableOpacity onPress={logout}>
                <Text style={styles.authText}>Log Out</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* Bottom Banner */}
      <View style={styles.bottomBanner}>
        {/* Menu Icon now in the banner */}
        <TouchableOpacity
          onPress={() => setSidebarVisible(true)}
          style={styles.menuButton}
        >
          <Ionicons name="menu" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Sidebar Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isSidebarVisible}
        onRequestClose={() => {
          setSidebarVisible(!isSidebarVisible);
        }}
      >
        <TouchableWithoutFeedback onPress={() => setSidebarVisible(false)}>
          <View style={styles.sidebarOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.sidebarContainer}>
                <SafeAreaView>
                  <View style={styles.sidebarHeader}>
                    <Text style={styles.sidebarTitle}>Menu</Text>
                    <TouchableOpacity onPress={() => setSidebarVisible(false)}>
                      <Ionicons name="close" size={28} color="#333" />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.sidebarBody}>
                    <TouchableOpacity
                      style={styles.sidebarItem}
                      onPress={() => navigateAndClose("/")}
                    >
                      <Ionicons name="home-outline" size={22} color="#333" />
                      <Text style={styles.sidebarItemText}>Home</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.sidebarItem}
                      onPress={() => navigateAndClose("/categories")}
                    >
                      <Ionicons name="grid-outline" size={22} color="#333" />
                      <Text style={styles.sidebarItemText}>Categories</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.sidebarItem}
                      onPress={() => navigateAndClose("/profile")}
                    >
                      <Ionicons name="person-outline" size={22} color="#333" />
                      <Text style={styles.sidebarItemText}>Profile</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.sidebarItem}
                      onPress={() => navigateAndClose("/my_requests")}
                    >
                      <Ionicons name="list-outline" size={22} color="#333" />
                      <Text style={styles.sidebarItemText}>My Requests</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.sidebarItem}
                      onPress={() => navigateAndClose("/providers_list")}
                    >
                      <Ionicons name="people-outline" size={22} color="#333" />
                      <Text style={styles.sidebarItemText}>All Providers</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.sidebarItem}
                      onPress={() => navigateAndClose("/provider_dashboard")}
                    >
                      <Ionicons name="briefcase-outline" size={22} color="#333" />
                      <Text style={styles.sidebarItemText}>Provider Dashboard</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.sidebarItem}
                      onPress={() => navigateAndClose("/onboarding")}
                    >
                      <Ionicons
                        name="add-circle-outline"
                        size={22}
                        color="#333"
                      />
                      <Text style={styles.sidebarItemText}>
                        Register as Provider
                      </Text>
                    </TouchableOpacity>
                  </View>
                </SafeAreaView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    backgroundColor: "#fff", // White
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 16,
    alignItems: "center",
    justifyContent: "space-between",
  },

  leftSide: {
    alignItems: "center",
    justifyContent: "center",
  },

  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  logoImage: {
    width: 24,
    height: 24,
    marginLeft: 8,
  },

  logoText: {
    color: "#3d00f5ff",
    fontSize: 22, // Increased font size for the logo
  },
  logoTextBold: {
    color: "#3d00f5ff",
  },

  tagline: {
    fontSize: 10,
    marginTop: 10,
  },

  taglineWord: {
    color: "#3d00f5ff", // Blue
    fontWeight: "bold",
  },

  taglinePipe: {
    color: "#F57C00", // Orange
    fontWeight: "bold",
  },

  rightSide: {
    flexDirection: "row",
    alignItems: "center",
  },

  authLinks: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
  },

  authText: {
    color: "#3d00f5ff", // Blue
    fontSize: 12,
    fontWeight: "bold",
  },

  profileIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#BDC3C7", // A simple grey circle for the icon
  },

  bottomBanner: {
    backgroundColor: "#f58700ff", // Orange
    paddingVertical: 8,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "flex-start",
  },

  navButton: {
    marginHorizontal: 10, // Adjust spacing between buttons
  },
  navButtonText: {
    color: "#ffffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  menuButton: {
    // Positioned within the banner
    paddingHorizontal: 10,
  },
  // Sidebar Styles
  sidebarOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sidebarContainer: {
    width: "60%", // Increased width for better visibility
    height: "100%",
    backgroundColor: "#eaf6ff", // Light blue background
    borderRadius: 15, // Rounded corners for a softer look
    borderWidth: 1,
    borderColor: "#e86f0dff", // A slightly darker blue for the border
    shadowColor: "#000",
    shadowOffset: {
      width: 10, // Increased shadow offset for a more pronounced 3D effect
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10, // Increased elevation for Android
  },
  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A5276",
  },
  sidebarBody: {
    padding: 20,
  },
  sidebarItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },
  sidebarItemText: {
    fontSize: 16,
    marginLeft: 15,
    fontWeight: "500",
    color: "#333",
  },
});