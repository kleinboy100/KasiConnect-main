import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { auth, db, storage } from "../firebaseConfig"; // Add db import
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; // Keep for image uploads
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "./lib/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore"; // Add Firestore imports

export default function EditProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    username: "", 
    email: "",
    phoneNumber: "",
    address: "",
    hourlyRate: "",
    bio: "",
    profileImage: "", // This can be a remote URL or a local URI
    category: "",
  });

  const { user } = useAuth(); // Get user from context

  // Fetch current user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (user) {
          // Fetch fresh data from Firestore first
          const userDocRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(userDocRef);
          let profileData;

          if (docSnap.exists()) {
            profileData = docSnap.data();
            // Cache the fresh data locally
            await AsyncStorage.setItem(`user_profile_${user.uid}`, JSON.stringify(profileData));
          } else {
            // Fallback to local storage if offline
            const localDataString = await AsyncStorage.getItem(`user_profile_${user.uid}`);
            if (localDataString) profileData = JSON.parse(localDataString);
          }

          if (profileData) {
            setFormData({
              displayName: profileData.fullName || "",
              username: profileData.username || "",
              email: profileData.email || user.email || "",
              phoneNumber: profileData.phoneNumber || "",
              address: profileData.location || "",
              hourlyRate: profileData.hourlyRate?.toString() || "0",
              bio: profileData.bio || "",
              profileImage: profileData.profileImage || "",
              category: profileData.category || "",
            });
          }
        } else {
          // If no user, stop loading
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        Alert.alert("Error", "Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData(); // This will run when the component mounts
  }, [user]); // Re-run if user changes

  // Handle image picker
  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Sorry, we need camera roll permissions to change your profile picture.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled) {
        setFormData({ ...formData, profileImage: result.assets[0].uri });
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  // Handle save changes
  const handleSaveChanges = async () => {
    // Validation
    if (!formData.displayName.trim()) {
      Alert.alert("Validation Error", "Please enter your full name");
      return;
    }

    if (!formData.username.trim()) {
      Alert.alert("Validation Error", "Please enter a username");
      return;
    }

    try {
      setSaving(true);

      if (!user) {
        Alert.alert("Error", "No user is logged in");
        setSaving(false);
        return;
      }

      let imageUrl = formData.profileImage;
      // If profileImage is a local URI (starts with 'file://'), upload it
      if (imageUrl && imageUrl.startsWith('file://')) {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const storageRef = ref(storage, `profile_images/${user.uid}/${Date.now()}`);
        
        const snapshot = await uploadBytes(storageRef, blob);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      // Prepare data object for Firestore
      const userUpdateData = {
        fullName: formData.displayName,
        username: formData.username,
        phoneNumber: formData.phoneNumber,
        location: formData.address,
        bio: formData.bio,
        hourlyRate: parseFloat(formData.hourlyRate) || 0,
        category: formData.category,
        profileImage: imageUrl,
        updatedAt: new Date().toISOString(),
      };

      // 1. Save to Firestore
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, userUpdateData);
      console.log("✅ Profile updated in Firestore");

      // 2. Update local storage cache
      const localProfileKey = `user_profile_${user.uid}`;
      const existingData = JSON.parse(await AsyncStorage.getItem(localProfileKey) || '{}');
      const mergedData = { ...existingData, ...userUpdateData };
      await AsyncStorage.setItem(localProfileKey, JSON.stringify(mergedData));

      // Check if we're in a navigation context
      if (router.canGoBack()) {
        // Go back to previous screen
        router.back();
      } else {
        // Navigate to profile directly if no back navigation available
        router.push("/profile");
      }
      
      Alert.alert("Success", "Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1A5276" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSaveChanges} disabled={saving}>
          <Text style={[styles.saveBtn, saving && styles.saveBtnDisabled]}>
            {saving ? "Saving..." : "Save"}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container}>
          {/* Profile Image Section */}
          <View style={styles.imageSection}>
            <View style={styles.profileImageContainer}>
              {formData.profileImage ? (
                <Image
                  source={{ uri: formData.profileImage }}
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
            </View>
            <TouchableOpacity style={styles.changePhotoBtn} onPress={pickImage}>
              <Text style={styles.changePhotoText}>Change Photo</Text>
            </TouchableOpacity>
          </View>

          {/* Form Fields */}
          <View style={styles.formSection}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor="#999"
                  value={formData.displayName}
                  onChangeText={(text) =>
                    setFormData({ ...formData, displayName: text })
                  }
                />
              </View>
            </View>

            {/* Username */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Username</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="at" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your username"
                  placeholderTextColor="#999"
                  value={formData.username}
                  onChangeText={(text) =>
                    setFormData({ ...formData, username: text })
                  }
                />
              </View>
            </View>

            {/* Email (Read-only) */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <View style={[styles.inputContainer, styles.disabledInput]}>
                <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: "#999" }]}
                  placeholder="Email"
                  placeholderTextColor="#999"
                  value={formData.email}
                  editable={false}
                />
              </View>
            </View>

            {/* Phone Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your phone number"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  value={formData.phoneNumber}
                  onChangeText={(text) =>
                    setFormData({ ...formData, phoneNumber: text })
                  }
                />
              </View>
            </View>

            {/* Hourly Rate */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Hourly Rate ($)</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="cash-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your hourly rate"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                  value={formData.hourlyRate}
                  onChangeText={(text) =>
                    setFormData({ ...formData, hourlyRate: text })
                  }
                />
              </View>
            </View>

            {/* Category */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Service Category</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="briefcase-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Hair and Beauty, Plumbing"
                  placeholderTextColor="#999"
                  value={formData.category}
                  onChangeText={(text) =>
                    setFormData({ ...formData, category: text })
                  }
                />
              </View>
            </View>

            {/* Address */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Address</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your address"
                  placeholderTextColor="#999"
                  value={formData.address}
                  onChangeText={(text) =>
                    setFormData({ ...formData, address: text })
                  }
                />
              </View>
            </View>

            {/* Bio */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bio</Text>
              <View style={[styles.inputContainer, styles.textAreaContainer]}>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Tell us about yourself and your services..."
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  value={formData.bio}
                  onChangeText={(text) =>
                    setFormData({ ...formData, bio: text })
                  }
                />
              </View>
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveChanges}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f5f5" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A5276",
  },

  saveBtn: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4CAF50",
  },

  saveBtnDisabled: {
    color: "#999",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    paddingVertical: 20,
    paddingBottom: 40,
  },

  // Image Section
  imageSection: {
    alignItems: "center",
    marginBottom: 30,
  },

  profileImageContainer: {
    marginBottom: 12,
  },

  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#1A5276",
  },

  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#1A5276",
    justifyContent: "center",
    alignItems: "center",
  },

  changePhotoBtn: {
    paddingVertical: 8,
    paddingHorizontal: 20,
  },

  changePhotoText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A5276",
  },

  // Form Section
  formSection: {
    paddingHorizontal: 16,
  },

  inputGroup: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
  },

  inputIcon: {
    marginRight: 10,
  },

  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333",
  },

  disabledInput: {
    backgroundColor: "#f5f5f5",
  },

  textAreaContainer: {
    alignItems: "flex-start",
    paddingVertical: 8,
  },

  textArea: {
    minHeight: 100,
    paddingTop: 8,
  },

  // Save Button
  saveButton: {
    backgroundColor: "#4CAF50",
    marginHorizontal: 16,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  saveButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
});