// app/ProviderProfileScreen.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { auth, db } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./lib/AuthContext"; // Import useAuth

export default function ProviderProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const { user } = useAuth(); // Get the user from AuthContext
  
  const [userData, setUserData] = useState({
    fullName: "Loading Name",
    username: "Loading Username",
    hourlyRate: 0,
    profileImage: "",
    email: "",
    location: "N/A",
    rating: 0,
    reviewsCount: 0,
    phoneNumber: "",
    bio: "",
    isProvider: false,
    jobsCompleted: 0,
  });
  
  const [recentWork, setRecentWork] = useState<any[]>([]);

  // Fetch provider data
  useEffect(() => {
    const fetchProviderData = async () => {
      try {
        if (!user) {
          setLoading(false);
          return;
        }

        // 1. Fetch from Firestore as the source of truth
        const userDocRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(userDocRef);
        let profileData;

        if (docSnap.exists()) {
          profileData = docSnap.data();
          // Cache the fresh data locally
          await AsyncStorage.setItem(`user_profile_${user.uid}`, JSON.stringify(profileData));
        } else {
          // 2. Fallback to local storage if Firestore is unavailable or document doesn't exist
          const localDataString = await AsyncStorage.getItem(`user_profile_${user.uid}`);
          if (localDataString) {
            profileData = JSON.parse(localDataString);
          }
        }

        if (profileData) {
          setUserData({
            fullName: profileData.fullName || "N/A",
            username: profileData.username || "N/A",
            hourlyRate: profileData.hourlyRate || 0,
            profileImage: profileData.profileImage || "",
            email: profileData.email || user.email || "",
            location: profileData.location || "N/A",
            rating: profileData.rating || 0,
            reviewsCount: profileData.reviewsCount || 0,
            phoneNumber: profileData.phoneNumber || "",
            bio: profileData.bio || "",
            isProvider: profileData.isProvider || false,
            jobsCompleted: 0, // This can be calculated separately
          });
        }

        // Fetch completed jobs count from local storage (this can remain as is for now)
        const allRequestsString = await AsyncStorage.getItem('serviceRequests');
        if (allRequestsString) {
          const allRequests = JSON.parse(allRequestsString);
          const completedJobs = allRequests.filter((req: any) => req.providerId === user.uid && req.status === 'completed');
          setUserData((prev) => ({ ...prev, jobsCompleted: completedJobs.length }));
        }

      } catch (error) {
        console.error("Error fetching provider data:", error);
        Alert.alert("Error", "Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchProviderData();

    // Placeholder for recent work - this can be fetched from a 'portfolio' subcollection in the future
    setRecentWork([
      { id: "1", image: require("../assets/images/Food.jpg") },
      { id: "2", image: require("../assets/images/hair.jpg") },
      { id: "3", image: require("../assets/images/events.jpg") },
    ]);
  }, [user]); // Add user to dependency array

  const handleLogout = async () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut(auth);
            router.replace("/");
          } catch (error) {
            console.error("Logout error:", error);
            Alert.alert("Error", "Failed to log out");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1A5276" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>      
      {/* The global Header is now provided by _layout.tsx */}

      <ScrollView contentContainerStyle={styles.container}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          {/* Profile Image */}
          <View style={styles.profileImageContainer}>
            {userData.profileImage ? (
              <Image
                source={{ uri: userData.profileImage }}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <MaterialCommunityIcons
                  name="account"
                  size={60}
                  color="#fff"
                />
              </View>
            )}
            <TouchableOpacity style={styles.editImageBtn}>
              <Ionicons name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Provider Name */}
          <Text style={styles.providerName}>{userData.fullName}</Text>

          {/* Username & Price */}
          <View style={styles.infoRow}>
            <Text style={styles.username}>@{userData.username}</Text>
            {userData.hourlyRate > 0 && (
              <View style={styles.priceBadge}>
                <Text style={styles.priceText}>
                  ${userData.hourlyRate}/hr
                </Text>
              </View>
            )}
          </View>

          {/* Contact & Location Info */}
          <View style={styles.contactInfoRow}>
            {userData.location && (
              <View style={styles.contactItem}>
                <Ionicons name="location-outline" size={14} color="#666" />
                <Text style={styles.contactText}>{userData.location}</Text>
              </View>
            )}
            {userData.phoneNumber && (
              <View style={styles.contactItem}>
                <Ionicons name="call-outline" size={14} color="#666" />
                <Text style={styles.contactText}>{userData.phoneNumber}</Text>
              </View>
            )}
          </View>

          {/* Stats Row */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{userData.jobsCompleted}</Text>
              <Text style={styles.statLabel}>Jobs</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{userData.reviewsCount}</Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Ionicons name="star" size={20} color="#FFA500" />
              <Text style={styles.statNumber}>{userData.rating.toFixed(1)}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>
        </View>

        {/* Bio Section */}
        {userData.isProvider && userData.bio ? (
          <View style={styles.bioSection}>
            <Text style={styles.bioText}>{userData.bio}</Text>
          </View>
        ) : null}

        {/* Recent Work Section */}
        <View style={styles.recentWorkSection}>
          <Text style={styles.sectionTitle}>Recent Work</Text>
          <View style={styles.workGrid}>
            {recentWork.map((work) => (
              <TouchableOpacity key={work.id} style={styles.workItem}>
                <Image source={work.image} style={styles.workImage} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={() => router.push("/edit-profile")}
          >
            <Ionicons name="create-outline" size={20} color="#fff" />
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingsBtn}
            onPress={() => router.push("/settings")}
          >
            <Ionicons name="settings-outline" size={20} color="#1A5276" />
            <Text style={styles.settingsText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity onPress={() => router.push("/")} style={styles.navItem}>
          <Ionicons name="home" size={24} color="#4CAF50" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/messages")}
          style={styles.navItem}
        >
          <Ionicons name="chatbubble-outline" size={24} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/bookings")}
          style={styles.navItem}
        >
          <Ionicons name="calendar-outline" size={24} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/profile")}
          style={styles.navItem}
        >
          <Ionicons name="person" size={24} color="#999" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f5f5" },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    paddingBottom: 100,
  },

  profileSection: {
    backgroundColor: "#fff",
    paddingVertical: 30,
    alignItems: "center",
    borderBottomWidth: 8,
    borderBottomColor: "#f5f5f5",
  },

  profileImageContainer: {
    position: "relative",
    marginBottom: 16,
  },

  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#1A5276",
  },

  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#1A5276",
    justifyContent: "center",
    alignItems: "center",
  },

  editImageBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#4CAF50",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },

  providerName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0b3b55",
    marginBottom: 8,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  contactInfoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 20,
    gap: 16,
  },

  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  username: {
    fontSize: 14,
    color: "#666",
    marginRight: 12,
  },

  priceBadge: {
    backgroundColor: "#FFA500",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },

  priceText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },

  contactText: {
    fontSize: 12,
    color: '#666',
  },

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: 20,
  },

  statItem: {
    alignItems: "center",
    flex: 1,
  },

  statNumber: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0b3b55",
    marginTop: 4,
  },

  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },

  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#e0e0e0",
  },

  bioSection: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginTop: 8,
  },

  bioText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },

  recentWorkSection: {
    backgroundColor: "#fff",
    padding: 16,
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0b3b55",
    marginBottom: 16,
  },

  workGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  workItem: {
    width: "31%",
    aspectRatio: 1,
    marginBottom: 10,
    borderRadius: 8,
    overflow: "hidden",
  },

  workImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  actionButtons: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 12,
  },

  editProfileBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#1A5276",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  editProfileText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },

  settingsBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#1A5276",
  },

  settingsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A5276",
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
});