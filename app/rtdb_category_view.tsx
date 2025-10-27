// app/rtdb_category_view.tsx
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from "react-native"; // Ensure TextInput is imported
import { getFirebaseDB } from "../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";

type Category = {
  id: string;
  name?: string;
  [key: string]: any;
};

export default function RTDBCategoryView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const db = getFirebaseDB();
        const snapshot = await getDocs(collection(db, "categories"));
        const items = snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as any) }));
        if (mounted) setCategories(items);
      } catch (error) {
        console.error("Failed to load categories:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FlatList
      data={categories}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <Text style={styles.title}>{item.name || item.id}</Text>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.centerText}>No categories found</Text>}
      contentContainerStyle={categories.length === 0 ? styles.center : undefined}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 16 },
  centerText: { textAlign: "center", marginTop: 8 },
  item: { padding: 12, borderBottomWidth: 1, borderColor: "#eee" },
  title: { fontSize: 16 },
});