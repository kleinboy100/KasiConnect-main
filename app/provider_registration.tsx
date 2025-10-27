import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { Picker } from '@react-native-picker/picker'; // For category dropdown
import { useAuth } from './lib/AuthContext';

export default function RegisterProvider() {
  const router = useRouter();
  const { user } = useAuth(); // Get the currently logged-in user
  const [fullName, setFullName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Fetch available categories from Firestore
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        const querySnapshot = await getDocs(collection(db, 'categories'));
        const fetchedCategories = querySnapshot.docs.map(doc => doc.data().name as string);
        setCategories(fetchedCategories);
        if (fetchedCategories.length > 0) {
          setSelectedCategory(fetchedCategories[0]); // Set default selected category
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        Alert.alert("Error", "Failed to load categories. Please try again.");
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);


  const handleRegister = async () => {
    if (!fullName || !selectedCategory || !description) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    if (!user) {
      Alert.alert('Not Logged In', 'You must be logged in to register as a provider.', [
        { text: 'OK', onPress: () => router.push('/login') }
      ]);
      return;
    }

    setLoading(true);
    try {
      // This form is for upgrading an existing user.
      // We will use a dedicated function for this in the future.
      // For now, we'll alert that this form is deprecated.
      Alert.alert(
        "Outdated Form",
        "Please use the full registration form from the sidebar to sign up as a provider.",
        [{ text: "OK", onPress: () => router.push('/onboarding') }]
      );
      
      // The logic below is now handled by authService.ts and onboarding.tsx
      /*
      const userProfile = {
        fullName: fullName,
        isProvider: true,
        category: selectedCategory
      };
      // This would then call a function like `updateUserToProvider(user.uid, userProfile)`
      */
      
    } catch (error: any) {
      console.error("Provider registration error:", error);
      Alert.alert('Registration Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Register as a Provider</Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
      />

      <View style={styles.pickerContainer}>
        {categoriesLoading ? (
          <ActivityIndicator size="small" color="#1A5276" />
        ) : categories.length > 0 ? (
          <Picker
            selectedValue={selectedCategory}
            onValueChange={(itemValue) => setSelectedCategory(itemValue)}
            style={styles.picker}
            itemStyle={styles.pickerItem}
          >
            {categories.map((cat, index) => (
              <Picker.Item key={index} label={cat} value={cat} />
            ))}
          </Picker>
        ) : (
          <Text style={styles.noCategoriesText}>No categories available. Please add some.</Text>
        )}
      </View>

      <TextInput
        style={[styles.input, styles.descriptionInput]}
        placeholder="Describe your services"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
      />

      <TouchableOpacity style={styles.registerButton} onPress={handleRegister} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.registerButtonText}>Register</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>Go back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: 30,
    color: '#1A5276',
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
  pickerItem: {
    fontSize: 16,
    color: '#333',
  },
  noCategoriesText: {
    padding: 15,
    color: '#666',
    textAlign: 'center',
  },
  registerButton: {
    width: '100%',
    padding: 15,
    backgroundColor: '#1A5276',
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  backText: {
    color: '#1A5276',
    fontSize: 16,
  },
});