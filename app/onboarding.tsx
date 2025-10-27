// app/OnboardingScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebaseConfig';
import { registerUserWithProfile, UserProfile } from './lib/authService'; // Corrected import path

const localCategories = [
  "Food and Catering",
  "Hair and Beauty",
  "Domestic Help",
  "Tutor",
  "Events",
  "Maintenance",
];

export default function OnboardingScreen() {
  const router = useRouter();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(localCategories[0] || '');
  const [isProvider, setIsProvider] = useState(true); // Default to true for provider onboarding
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  useEffect(() => {
    if (localCategories.length > 0 && !selectedCategory) {
      setSelectedCategory(localCategories[0]);
    }
  }, []);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission required", "You need to allow access to your photos to upload an image.");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!pickerResult.canceled) {
      setImageUri(pickerResult.assets[0].uri);
    }
  };

  const uploadImage = async (): Promise<string> => {
    if (!imageUri) return '';

    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const filename = `profile_${Date.now()}.jpg`;
      const storageRef = ref(storage, `profile_images/${filename}`);
      
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      return '';
    }
  };

  const handleCompleteProfile = async () => {
    // Validation
    if (!email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please provide email and password.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    if (!fullName || !location || !phoneNumber || !selectedCategory || !description) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    
    if (isProvider && (!username || !hourlyRate)) {
      Alert.alert('Error', 'As a provider, Username and Hourly Rate are required.');
      return;
    }

    setLoading(true);

    try {
      // Upload profile image if selected
      const imageUrl = await uploadImage();

      // Prepare user profile data
      const userProfile: UserProfile = {
        fullName,
        username: username || fullName.replace(/\s+/g, '').toLowerCase(),
        location,
        phoneNumber,
        isProvider,
        category: isProvider ? selectedCategory : '',
        description: isProvider ? description : '',
        hourlyRate: isProvider ? parseFloat(hourlyRate) || 0 : 0,
        profileImage: imageUrl,
      };

      // Register user using the centralized auth service
      await registerUserWithProfile(email, password, userProfile);
      
      Alert.alert('Success', 'Your profile has been created!', [
        { text: 'OK', onPress: () => {
          console.log("Redirecting to profile after successful registration...");
          router.replace('/profile');
        }}
      ]);

    } catch (error: any) {
      console.error("Onboarding error:", error);
      Alert.alert('Profile Setup Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.outerContainer}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={28} color="#1A5276" />
      </TouchableOpacity>
      
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Complete Your Profile</Text>
        <Text style={styles.subtitle}>Welcome! Let's get your account set up.</Text>

        {/* Email */}
        <TextInput
          style={styles.input}
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* Password */}
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        {/* Confirm Password */}
        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        {/* Full Name */}
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
        />

        {/* Username */}
        <TextInput
          style={styles.input}
          placeholder="Username (e.g., AvocadoChimp)"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        {/* Location */}
        <TextInput
          style={styles.input}
          placeholder="Your Location (e.g., Soweto)"
          value={location}
          onChangeText={setLocation}
          autoCapitalize="words"
        />

        {/* Phone Number */}
        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
        />

        {/* Provider Toggle */}
        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>Are you a service provider?</Text>
          <Switch
            value={isProvider}
            onValueChange={setIsProvider}
            trackColor={{ false: "#ccc", true: "#1A5276" }}
            thumbColor={isProvider ? "#4CAF50" : "#f4f3f4"}
          />
        </View>
        
        {/* Hourly Rate (only for providers) */}
        {isProvider && (
          <TextInput
            style={styles.input}
            placeholder="Hourly Rate ($)"
            value={hourlyRate}
            onChangeText={setHourlyRate}
            keyboardType="decimal-pad"
          />
        )}

        {/* Description */}
        <TextInput
          style={[styles.input, styles.descriptionInput]}
          placeholder="Tell us a bit about yourself..."
          value={description}
          onChangeText={setDescription}
          multiline
        />

        {/* Profile Picture */}
        <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
          <Text style={styles.imagePickerButtonText}>
            {imageUri ? 'Change Profile Picture' : 'Select Profile Picture'}
          </Text>
        </TouchableOpacity>

        {imageUri && (
          <Image source={{ uri: imageUri }} style={styles.imagePreview} />
        )}

        {/* Category Picker */}
        <View style={styles.pickerContainer}>
          {localCategories.length > 0 ? (
            <Picker
              selectedValue={selectedCategory}
              onValueChange={(itemValue) => setSelectedCategory(itemValue)}
              style={styles.picker}
            >
              {localCategories.map((cat, index) => (
                <Picker.Item key={index} label={cat} value={cat} />
              ))}
            </Picker>
          ) : (
            <Text style={styles.noCategoriesText}>No categories available.</Text>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleCompleteProfile} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Save and Continue</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f4f6f8',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1A5276',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  input: {
    width: '100%',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  switchLabel: {
    fontSize: 16,
    color: '#333',
  },
  pickerContainer: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  picker: {
    width: '100%',
    height: 50,
  },
  noCategoriesText: {
    padding: 15,
    color: '#666',
    textAlign: 'center',
  },
  button: {
    width: '100%',
    padding: 15,
    backgroundColor: '#1A5276',
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  imagePickerButton: {
    width: '100%',
    padding: 15,
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  imagePickerButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imagePreview: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
    backgroundColor: '#e0e0e0',
    borderWidth: 2,
    borderColor: '#1A5276',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
});