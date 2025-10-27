import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './lib/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import Header from './header';

export default function MyRequestsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const allRequestsString = await AsyncStorage.getItem('serviceRequests');
      const allRequests = allRequestsString ? JSON.parse(allRequestsString) : [];
      
      // Filter requests made by the current user
      const userRequests = allRequests.filter((req: any) => req.userId === user.uid);
      setRequests(userRequests);
    } catch (error) {
      console.error("Error fetching service requests:", error);
      Alert.alert('Failed to load your requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }
    fetchRequests();
  }, [user]);

  const renderRequestItem = ({ item }: { item: any }) => (
    <View style={styles.requestCard}>
      <Text style={styles.categoryText}>{item.category}</Text>
      <Text style={styles.detailText}>Date: {item.date} at {item.time}</Text>
      <Text style={styles.detailText}>Location: {item.location}</Text>
      {item.status === 'accepted' && item.providerName && (
        <Text style={styles.providerText}>Provider: {item.providerName}</Text>
      )}
      <View style={[styles.statusBadge, { backgroundColor: item.status === 'pending' ? '#FFA500' : '#4CAF50' }]}>
        <Text style={styles.statusText}>{item.status}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <Header />
      <View style={styles.container}>
        <Text style={styles.title}>My Service Requests</Text>
        {loading ? (
          <ActivityIndicator size="large" color="#1A5276" />
        ) : (
          <FlatList
            data={requests}
            renderItem={renderRequestItem}
            keyExtractor={item => item.id}
            ListEmptyComponent={<Text style={styles.emptyText}>You haven't made any requests yet.</Text>}
            onRefresh={fetchRequests}
            refreshing={loading}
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
  requestCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    elevation: 2,
  },
  categoryText: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 8 },
  detailText: { fontSize: 14, color: '#666', marginBottom: 4 },
  providerText: { fontSize: 14, color: '#1A5276', fontWeight: 'bold', marginTop: 8 },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  statusText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
});