// app/services/authService.ts
import * as SecureStore from "expo-secure-store";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, User as FirebaseUser, updateProfile } from 'firebase/auth';
import { Timestamp, doc, setDoc } from 'firebase/firestore'; 
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db } from '../../firebaseConfig'; // Correct path

const TOKEN_KEY = "user-auth-token";

/**
 * Interface for user profile data
 */
export interface UserProfile {
  fullName: string;
  username: string;
  location: string;
  phoneNumber: string;
  isProvider: boolean;
  category?: string;
  description?: string;
  hourlyRate?: number;
  profileImage?: string;
}

/**
 * Logs in a user with Firebase Authentication
 * @param email - The user's email
 * @param password - The user's password
 * @returns The Firebase user object
 */
export const login = async (email: string, password: string): Promise<FirebaseUser> => {
  try {
    console.log(`Attempting to log in with email: ${email}`);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log("Login successful");
    return userCredential.user;
  } catch (error: any) {
    console.error("Login error:", error);
    throw new Error(error.message || "Failed to log in");
  }
};

/**
 * Registers a new user with Firebase Authentication and saves their profile 
 * data to the Firestore database.
 * 
 * @param email - The user's email
 * @param password - The user's password
 * @param userProfile - An object containing additional profile data
 * @returns The created Firebase user object
 */
export const registerUserWithProfile = async (
  email: string, 
  password: string, 
  userProfile: UserProfile
): Promise<FirebaseUser> => {
  
  if (!email || !password) {
    throw new Error("Email and password are required for registration.");
  }
  
  if (!userProfile.fullName || !userProfile.username) {
    throw new Error("Full name and username are required.");
  }
    
  try {
    console.log(`Attempting to register user with email: ${email}`);
    
    // 1. Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update the user's display name in Firebase Auth
    await updateProfile(user, { displayName: userProfile.fullName });

    // 2. Prepare the main user profile data for the /users collection
    const profileData = {
      uid: user.uid,
      fullName: userProfile.fullName,
      email: email,
      username: userProfile.username,
      location: userProfile.location || '',
      phoneNumber: userProfile.phoneNumber || '',
      isProvider: userProfile.isProvider,
      // Add provider-specific fields directly to the user document
      category: userProfile.isProvider ? userProfile.category || '' : '',
      description: userProfile.isProvider ? userProfile.description || '' : '',
      bio: userProfile.isProvider ? userProfile.description || '' : '', // Use 'bio' for consistency
      hourlyRate: userProfile.isProvider ? userProfile.hourlyRate || 0 : 0,
      profileImage: userProfile.profileImage || '',
      createdAt: Timestamp.now(),
      rating: 0,
      reviewsCount: 0,
    };

    // 3. Save to Firestore and local storage
    const userDocRef = doc(db, "users", user.uid);
    await setDoc(userDocRef, profileData);
    console.log('✅ User profile saved to Firestore');
    const localProfileKey = `user_profile_${user.uid}`;
    await AsyncStorage.setItem(localProfileKey, JSON.stringify(profileData));

    console.log('🎉 User registered successfully and all profile data saved!');
    return user;

  } catch (error: any) {
    console.error('❌ Registration error:', error);
    
    // Provide more specific error messages
    if (error.code === 'auth/email-already-in-use') {
      throw new Error("This email is already registered. Please log in instead.");
    } else if (error.code === 'auth/weak-password') {
      throw new Error("Password should be at least 6 characters.");
    } else if (error.code === 'auth/invalid-email') {
      throw new Error("Invalid email address.");
    }
    
    throw new Error(error.message || "Failed to register user");
  }
};

/**
 * Stores the authentication token securely
 */
export const storeToken = async (token: string): Promise<void> => {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch (error) {
    console.error("Error storing token:", error);
  }
};

/**
 * Retrieves the stored authentication token
 */
export const getToken = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error("Error retrieving token:", error);
    return null;
  }
};

/**
 * Removes the stored authentication token
 */
export const removeToken = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error("Error removing token:", error);
  }
};