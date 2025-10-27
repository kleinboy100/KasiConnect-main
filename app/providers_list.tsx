import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import Header from './header';

export default function ProvidersListScreen() {
  const router = useRouter();
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProviders = async () => {
      setLoading(true);
      try {
        // Fetch all documents from the 'users' collection where 'isProvider' is true
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('isProvider', '==', true));
        const querySnapshot = await getDocs(q);
        
        const providersList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProviders(providersList);
      } catch (error) {
        console.error("Error fetching providers:", error);
        Alert.alert('Error', 'Failed to load providers.');
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, []);

  const renderProviderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.providerCard} 
      onPress={() => router.push({
        pathname: "/provider/[id]",
        params: { id: item.id }
      })}>
      {item.profileImage ? (
        <Image source={{ uri: item.profileImage }} style={styles.profileImage} />
      ) : (
        <View style={styles.profileImagePlaceholder}>
          <Ionicons name="person" size={30} color="#fff" />
        </View>
      )}
      <View style={styles.providerInfo}>
        <Text style={styles.providerName}>{item.fullName}</Text>
        <Text style={styles.providerCategory}>{item.category || 'N/A'}</Text>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={16} color="#FFC107" />
          <Text style={styles.ratingText}>{item.rating?.toFixed(1) || '0.0'}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
     
      <View style={styles.container}>
        <Text style={styles.title}>All Registered Providers</Text>
        {loading ? (
          <ActivityIndicator size="large" color="#1A5276" />
        ) : (
          <FlatList
            data={providers}
            renderItem={renderProviderItem}
            keyExtractor={item => item.id}
            ListEmptyComponent={<Text style={styles.emptyText}>No providers registered yet.</Text>}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f4f6f8' },
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A5276', marginBottom: 20 },
  providerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, elevation: 2 },
  profileImage: { width: 50, height: 50, borderRadius: 25, marginRight: 12, borderWidth: 1, borderColor: '#eee' },
  profileImagePlaceholder: { width: 50, height: 50, borderRadius: 25, marginRight: 12, backgroundColor: '#ccc', justifyContent: 'center', alignItems: 'center' },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  providerCategory: { fontSize: 12, color: '#666', marginTop: 2 },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ratingText: { marginLeft: 4, fontSize: 12, color: '#666' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
});