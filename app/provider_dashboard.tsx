import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, getDocs } from 'firebase/firestore'; // Keep for fetching categories
import { db } from '../firebaseConfig';
import { Picker } from '@react-native-picker/picker'; 
import { useAuth } from './lib/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import Header from './header';

export default function ProviderDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [providerData, setProviderData] = useState<any>(null);
  const [notificationCount, setNotificationCount] = useState(0);
  const [requests, setRequests] = useState<any[]>([]); // Re-introduce requests state for provider view
  const [isProvider, setIsProvider] = useState(false);

  // State for the upgrade form
  const [description, setDescription] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }

    const fetchData = async () => {
      try {
        let currentIsProvider = false;
        let currentProviderData: any = null;

        // 1. Try to load provider data from local storage first
        const localProfileKey = `user_profile_${user.uid}`;
        const localDataString = await AsyncStorage.getItem(localProfileKey);
        if (localDataString) {
          const localData = JSON.parse(localDataString);
          if (localData.isProvider) {
            currentIsProvider = true;
            currentProviderData = localData;
          }
        }

        setIsProvider(currentIsProvider);
        setProviderData(currentProviderData);

        if (!currentIsProvider) {
          // If user is still not a provider after checking both, fetch categories for the form
          const categoriesSnapshot = await getDocs(collection(db, 'categories'));
          const fetchedCategories = categoriesSnapshot.docs.map(doc => doc.data().name as string);
          setCategories(fetchedCategories);
          if (fetchedCategories.length > 0) {
            setSelectedCategory(fetchedCategories[0]);
          }
          setLoading(false); // Stop loading if not a provider and form is ready
          return;
        }

        // If user is a provider, fetch new requests to determine notification count
        const allRequestsString = await AsyncStorage.getItem('serviceRequests');
        if (allRequestsString && currentProviderData?.category) {
          const allRequests = JSON.parse(allRequestsString);
          const newRequests = allRequests.filter(
            (req: any) => 
              req.category.toLowerCase() === currentProviderData.category.toLowerCase() &&
              req.status === 'pending'
          );
          setNotificationCount(newRequests.length);
        }

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        Alert.alert('Error', 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, isProvider]); // Re-run when isProvider status changes

  // Render function for requests (if needed for a FlatList)
  const renderRequestItem = ({ item }: { item: any }) => (
    <View style={styles.requestCard}>
      <Text style={styles.categoryText}>{item.category}</Text>
      <Text style={styles.detailText}>Location: {item.location}</Text>
      <TouchableOpacity style={styles.acceptButton} onPress={() => Alert.alert("Offer", "This will make an offer.")}>
        <Text style={styles.acceptButtonText}>Make an Offer</Text>
      </TouchableOpacity>
    </View>
  );

  const handleUpgradeToProvider = async () => {
    if (!selectedCategory || !description || !hourlyRate) {
      Alert.alert('Missing Information', 'Please fill out all fields to become a provider.');
      return;
    }
    if (!user) return;

    setFormLoading(true);
    try {
      // Prepare the data to update the user's document in local storage
      const providerUpdateData = {
        isProvider: true,
        bio: description,
        description: description, // for consistency if used elsewhere
        hourlyRate: parseFloat(hourlyRate) || 0,
        category: selectedCategory,
        updatedAt: new Date().toISOString(),
      };

      // Save the updated data to local storage
      const localProfileKey = `user_profile_${user.uid}`;

      const existingDataString = await AsyncStorage.getItem(localProfileKey);
      const existingData = existingDataString ? JSON.parse(existingDataString) : {};
      const mergedData = { ...existingData, ...providerUpdateData };
      await AsyncStorage.setItem(localProfileKey, JSON.stringify(mergedData));

      Alert.alert('Success!', 'You are now a registered provider.');

      // Update state to re-render the component as a provider, triggering the useEffect
      setIsProvider(true);

    } catch (error) {
      console.error("Error upgrading to provider:", error);
      Alert.alert('Error', 'Could not complete your registration. Please try again.');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#1A5276" /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Header />
      <ScrollView style={styles.container}> {/* Wrap content in ScrollView */}
        <View style={styles.dashboardHeader}>
          <Text style={styles.title}>{isProvider ? "Provider Dashboard" : "Become a Provider"}</Text>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={28} color="#1A5276" />
            {notificationCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>{notificationCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {providerData ? (
          <View> {/* Use View here, ScrollView is outer */}
            {/* Profile Summary Card */}
            <View style={styles.profileCard}>
              <Text style={styles.profileName}>{providerData.fullName}</Text>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color="#FFC107" />
                <Text style={styles.ratingText}>{providerData.rating?.toFixed(1) || '0.0'}</Text>
              </View>
            </View>

            {/* Action Grid */}
            <View style={styles.actionGrid}>
              <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/incoming_requests')}>
                <Ionicons name="list-circle-outline" size={40} color="#1A5276" />
                <Text style={styles.actionText}>Incoming Requests</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionCard} onPress={() => Alert.alert("Messages", "This will open the messaging screen.")}>
                <Ionicons name="chatbubbles-outline" size={40} color="#1A5276" />
                <Text style={styles.actionText}>Messages</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/edit-profile')}>
                <Ionicons name="person-circle-outline" size={40} color="#1A5276" />
                <Text style={styles.actionText}>Edit Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionCard} onPress={() => Alert.alert("Earnings", "This will show your earnings report.")}>
                <Ionicons name="cash-outline" size={40} color="#1A5276" />
                <Text style={styles.actionText}>My Earnings</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          // View for non-providers
          <View>
            <Text style={styles.upgradeSubtitle}>Fill out the form below to start receiving service requests.</Text>
            {/* Email (Read-only) */}
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={user?.email || ''}
              editable={false}
            />

            {/* Category Picker */}
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedCategory}
                onValueChange={(itemValue) => setSelectedCategory(itemValue)}
              >
                {categories.map((cat, index) => (
                  <Picker.Item key={index} label={cat} value={cat} />
                ))}
              </Picker>
            </View>

            {/* Hourly Rate */}
            <TextInput
              style={styles.input}
              placeholder="Hourly Rate ($)"
              value={hourlyRate}
              onChangeText={setHourlyRate}
              keyboardType="decimal-pad"
            />

            {/* Description / Bio */}
            <TextInput
              style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
              placeholder="Describe your services and experience"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            {/* Submit Button */}
            <TouchableOpacity style={styles.registerButton} onPress={handleUpgradeToProvider} disabled={formLoading}>
              {formLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.registerButtonText}>Complete Registration</Text>}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f4f6f8' },
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  dashboardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, // Added marginBottom
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A5276' },
  notificationButton: { },
  notificationBadge: { position: 'absolute', right: -5, top: -5, backgroundColor: 'red', borderRadius: 10, width: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  notificationText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  profileCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, elevation: 3 },
  profileName: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  ratingText: { marginLeft: 4, fontSize: 16, color: '#666' },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  actionCard: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 2,
  },
  actionText: { marginTop: 8, fontSize: 14, fontWeight: '600', color: '#333', textAlign: 'center' },
  nonProviderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  nonProviderTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A5276', textAlign: 'center', marginTop: 16 },
  nonProviderSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginTop: 8, marginBottom: 24 },
  registerButton: {
    backgroundColor: '#1A5276',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 8,
    alignItems: 'center',
  },
  registerButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Styles for the upgrade form
  upgradeTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A5276', textAlign: 'center' },
  upgradeSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 20 },
  acceptButton: { backgroundColor: '#4CAF50', paddingVertical: 10, borderRadius: 6, marginTop: 12, alignItems: 'center' },
  acceptButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
  requestCard: { backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, elevation: 2 },
  categoryText: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 8 },
  detailText: { fontSize: 14, color: '#666', marginBottom: 4 },
  upgradeButton: {
    backgroundColor: '#1A5276',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledInput: {
    backgroundColor: '#e9ecef',
    color: '#6c757d',
  },
  pickerContainer: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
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
});