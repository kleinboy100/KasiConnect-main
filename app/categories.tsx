import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig'; // Keep Firestore for categories

// Mapping of category names to local images.
const categoryImageMap = {
  "Food and Catering": require("../assets/images/Food.jpg"),
  "Hair and Beauty": require("../assets/images/hair.jpg"),
  "Domestic Help": require("../assets/images/domestic.jpg"),
  "Tutor": require("../assets/images/tutor.jpg"),
  "Events": require("../assets/images/events.jpg"),
  "Maintenance": require("../assets/images/maintenance.jpg"),
  "Plumbing": require("../assets/images/maintenance.jpg"),
};

export default function CategoriesScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<{ name: string }[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "categories"));
        const fetchedCategories = querySnapshot.docs.map((doc) => ({
          name: doc.data().name as string,
        }));
        setCategories(fetchedCategories);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  return (
    <View style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1A5276" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Categories</Text>
        <View style={{ width: 24 }} /> 
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        {categories.map((category) => (
          <View key={category.name} style={styles.categoryItemContainer}>
            <Link
              href={{
                pathname: "/category_screen",
                params: { category: category.name },
              }}
              asChild
            >
              <TouchableOpacity style={styles.categoryItem}>
                <Image source={categoryImageMap[category.name] || require("../assets/images/maintenance.jpg")} style={styles.categoryImage} />
                <Text style={styles.categoryText}>{category.name}</Text>
                <Ionicons name="chevron-forward" size={22} color="#999" />
              </TouchableOpacity>
            </Link>
            <Link href={{
              pathname: "/rtdb_category_view",
              params: { category: category.name },
            }} asChild>
              <TouchableOpacity style={styles.testButton}>
                <Text style={styles.testButtonText}>View in RTDB</Text>
              </TouchableOpacity>
            </Link>
            <Link href="/onboarding" asChild>
              <TouchableOpacity style={styles.registerButton}>
                <Text style={styles.registerButtonText}>
                  Register in this Category
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A5276',
  },
  backButton: {},
  container: {
    padding: 16,
  },
  categoryItemContainer: {
    marginBottom: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 16,
  },
  categoryText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  testButton: {
    backgroundColor: '#1A5276',
    padding: 8,
    alignItems: 'center',
  },
  testButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  registerButton: {
    backgroundColor: '#4CAF50', // A green color to differentiate
    padding: 8,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: 'center',
  },
  registerButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
});