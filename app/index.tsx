import { Link } from "expo-router";
import React, { useEffect, useState, useRef } from "react";
import { 
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  View,
  FlatList,
  Dimensions,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "./header";
import { LinearGradient } from 'expo-linear-gradient';


// Placeholder data for top-rated users
const topRatedUsers = [
  { id: 0, name: "Sipho Dlamini", specialty: "Mechanic" },
  { id: 1, name: "Thandi Mokoena", specialty: "Electrician" },
  { id: 2, name: "Lungi Ndlovu", specialty: "Plumber" },
  { id: 3, name: "Kabelo Maseko", specialty: "Carpenter" },
  { id: 4, name: "Zandile Zulu", specialty: "Painter" },
  { id: 5, name: "Mpho Khumalo", specialty: "Gardener" },
  { id: 6, name: "Nandi Sibiya", specialty: "Welder" },
  { id: 7, name: "Bongani Cele", specialty: "Builder" },
  { id: 8, name: "Ayanda Gumede", specialty: "Hairdresser" },
  { id: 9, name: "Sizwe Nxumalo", specialty: "Chef" },
  { id: 10, name: "Palesa Mohlala", specialty: "Seamstress" },
  { id: 11, name: "Jabu Mahlangu", specialty: "Tutor" },
  { id: 12, name: "Nomsa Dube", specialty: "Nurse" },
  { id: 13, name: "Themba Mthethwa", specialty: "Driver" },
];

// Mapping of category names to local images.
// This is a temporary solution until images are stored in the cloud.
const categoryImageMap: { [key: string]: any } = {
  "Food and Catering": require("../assets/images/Food.jpg"),
  "Hair and Beauty": require("../assets/images/hair.jpg"),
  "Domestic Help": require("../assets/images/domestic.jpg"),
  "Tutor": require("../assets/images/tutor.jpg"),
  "Events": require("../assets/images/events.jpg"),
  "Maintenance": require("../assets/images/maintenance.jpg"),
  "Plumbing": require("../assets/images/maintenance.jpg"), // Assuming same image for now
};

// Hardcoded categories
const hardcodedCategories = [
  { name: "Food and Catering" },
  { name: "Hair and Beauty" },
  { name: "Domestic Help" },
  { name: "Tutor" },
  { name: "Events" },
  { name: "Maintenance" },
  { name: "Plumbing" },
];

// Get unique image sources for the slideshow
const slideShowImages = [...new Set(Object.values(categoryImageMap))];

export default function Index() {
  const [categories] = useState(hardcodedCategories);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCategories, setFilteredCategories] = useState(hardcodedCategories);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList | null>(null);
  const shineAnimation = useRef(new Animated.Value(0)).current;

  // Effect to handle filtering when search query changes
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCategories(categories); // If search is empty, show all
    } else {
      const filtered = categories.filter(category =>
        category.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  }, [searchQuery, categories]);

  // Effect for automatic slideshow
  useEffect(() => {
    const interval = setInterval(() => {
      // Calculate the next index, looping back to the start if at the end
      const nextIndex = (currentIndex + 1) % slideShowImages.length;

      // Programmatically scroll the FlatList to the next image
      if (flatListRef.current) {
        flatListRef.current.scrollToIndex({
          animated: true,
          index: nextIndex,
        });
      }

      // Update the state to track the current slide
      setCurrentIndex(nextIndex);
    }, 5000); // Change slide every 5 seconds

    // Clear the interval when the component unmounts to prevent memory leaks
    return () => clearInterval(interval);
  }, [currentIndex]);

  // Effect for the shining animation on the title
  useEffect(() => {
    Animated.loop(
      Animated.timing(shineAnimation, {
        toValue: 1,
        duration: 2500, // Speed of the shine
        useNativeDriver: false, // useNativeDriver: false is required for gradient animations
      })
    ).start();
  }, [shineAnimation]);

  const translateX = shineAnimation.interpolate({ inputRange: [0, 1], outputRange: [-100, 400] });

  return (
    <View style={styles.container}>
      {/* Custom Header at the top */}
      <Header />

      <ScrollView>
        {/* Top Section  */}
        <View style={styles.topSection}>
          <FlatList
            ref={flatListRef}
            data={slideShowImages}
            renderItem={({ item }) => (
              <Image source={item} style={styles.slideImage} resizeMode="contain" />
            )}
            keyExtractor={(item, index) => index.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            getItemLayout={(data, index) => ({
              length: Dimensions.get('window').width,
              offset: Dimensions.get('window').width * index,
              index,
            })}
          />
        </View>

        {/* Top Rated Users Section 
        <View style={styles.ratedUsersSection}>
          <Text style={styles.sectionTitle}>Top Rated</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {topRatedUsers.map((user) => (
              <View key={user.id} style={styles.userCard}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userSpecialty}>{user.specialty}</Text>
              
                <View style={styles.userImage} />
              </View>
            ))}
          </ScrollView>
        </View>*/}

        <View style={styles.bottomSection}>
          {/* Additional content can go here */}

          {/* Explore Categories Heading */}
          <View style={styles.categoriesContainer}>
            <View style={styles.exploreCategoriesTitle}>
              <LinearGradient
                colors={['#1A5276', '#2471A3', '#1A5276']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
              <Animated.View style={[styles.shineEffect, { transform: [{ translateX }] }]} />
              <Text style={styles.exploreCategoriesText}>
                Explore Categories
              </Text>
            </View>

            {/* Search Bar */}
            <View style={styles.searchBarContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search for services..."
                value={searchQuery}
                onChangeText={setSearchQuery} />
            </View>
            <View style={styles.categoriesGrid}>
              {filteredCategories.map((category) => (
                <Link
                  key={category.name}
                  href={{
                    pathname: "/category_screen",
                    params: { category: category.name },
                  }} asChild>
                  <TouchableOpacity style={styles.button}>
                    <Image source={categoryImageMap[category.name] || require("../assets/images/maintenance.jpg")} style={styles.categoryImage} />
                    <Text style={styles.buttonText}>{category.name}</Text>
                    <Ionicons name="chevron-forward" size={22} color="#999" />
                  </TouchableOpacity>
                </Link>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#d9d9d9ff", // Lighter background
  },

  topSection: { // This section now contains the welcome image and the search button
    height: 200, // Fixed height for the slideshow
    backgroundColor: "#ECF0F1",
  },

  ratedUsersSection: {
    flex: 0.8,
    backgroundColor: "#ECF0F1", // Changed to light grey
    paddingTop: 2,
    paddingBottom: 1,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000000ff",
    marginLeft: 16,
    marginBottom: 10,
  },

  userCard: {
    width: 60, // Increased width to properly contain the image and text
    alignItems: "center",
    marginHorizontal: 20, // Increased margin to add more space between users
  },

  userImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#BDC3C7",
  },

  userName: {
    fontWeight: "bold",
    fontSize: 12,
    color: "#000000ff",
  },

  userSpecialty: {
    fontSize: 10,
    color: "#000000ff",
    marginBottom: 5,
  },

  bottomSection: {
    paddingTop: 20,
    paddingBottom: 40,
  },
  categoriesContainer: {
    // No flex needed here anymore
  },
  categoriesGrid: {
    paddingHorizontal: 16, // Add horizontal padding
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffffff', // Changed to light blue
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  buttonText: {
    flex: 1,
    color: "#1A5276", 
    fontSize: 16,
    fontWeight: "600",
  },
  categoryImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 16,
  },
  searchBarContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  exploreCategoriesTitle: {
    backgroundColor: "#1A5276", // Fallback color
    borderRadius: 50,
    marginHorizontal: 20,
    marginBottom: 15,
    // iOS Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    // Android elevation
    elevation: 8,
    overflow: 'hidden', // Important to contain the gradient and shine
  },
  exploreCategoriesText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: 'transparent', // Text needs a transparent background
  },
  shineEffect: {
    ...StyleSheet.absoluteFillObject,
    width: '30%', // Width of the shine
    backgroundColor: 'rgba(255, 255, 255, 0.05)', // Shine color (5% opacity)
    // Skew the shine for a more dynamic look
    transform: [
      { skewX: '-25deg' }
    ],
  },
  searchInput: {
    width: '72%', // 90% decreased by 20%
    height: 36,   // Reduced height
    backgroundColor: "#fff",
    borderRadius: 18, // Adjusted for new height
    paddingHorizontal: 12, // Adjusted padding
    fontSize: 14, // Reduced font size
    color: "#333",
    shadowColor: "#000000ff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.9,
    shadowRadius: 2,
    elevation: 3,
  },
  slideImage: {
    width: Dimensions.get('window').width, // Each slide takes the full screen width
    height: '100%',
  },
});