// services/databaseService.ts
import { 
  doc, setDoc, getDoc, collection, query, where, getDocs, addDoc, Timestamp 
} from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, User as FirebaseUser, signInWithEmailAndPassword 
} from 'firebase/auth';
import { db, auth } from '../../firebaseConfig';  // Adjust path if firebaseConfig.ts is elsewhere

// --- Categories Collection ---

/**
 * Add a new category
 * @param categoryId - Meaningful ID (e.g., "plumbing")
 * @param data - Category details
 */
export const addCategory = async (categoryId: string, data: {
  name: string;
  description?: string;
  iconUrl?: string;
}): Promise<void> => {
  try {
    await setDoc(doc(db, 'categories', categoryId), data);
    console.log(`✅ Category added: ${categoryId}`);
  } catch (error) {
    console.error('❌ Error adding category:', error);
    throw error;
  }
};

/**
 * Get all categories
 * @returns Array of categories
 */
export const getAllCategories = async (): Promise<any[]> => {
  try {
    const categoriesRef = collection(db, 'categories');
    const snapshot = await getDocs(categoriesRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    throw error;
  }
};

// --- Providers Collection ---

/**
 * Register a provider (creates auth user + provider document with category linking)
 * @param email - Provider's email
 * @param password - Password
 * @param providerData - Provider details including categoryIds array
 * @returns The Firebase user
 */
export const registerProvider = async (
  email: string,
  password: string,
  providerData: {
    name: string;
    contactInfo: { email: string; phone: string };
    bio: string;
    serviceAreas: string[];
    categoryIds: string[];  // Array of category IDs (e.g., ["plumbing", "electrical"])
  }
): Promise<FirebaseUser> => {
  try {
    // Create auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Save provider document (ID = user.uid)
    await setDoc(doc(db, 'providers', user.uid), {
      userId: user.uid,
      name: providerData.name,
      contactInfo: providerData.contactInfo,
      bio: providerData.bio,
      serviceAreas: providerData.serviceAreas,
      categoryIds: providerData.categoryIds,
      createdAt: Timestamp.now(),
    });

    console.log(`✅ Provider registered: ${user.uid}`);
    return user;
  } catch (error: any) {
    console.error('❌ Error registering provider:', error);
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('This email is already in use.');
    }
    throw error;
  }
};

/**
 * Get providers by category ID (using array-contains for efficiency)
 * @param categoryId - e.g., "plumbing"
 * @returns Array of matching providers
 */
export const getProvidersByCategory = async (categoryId: string): Promise<any[]> => {
  try {
    const q = query(
      collection(db, 'providers'),
      where('categoryIds', 'array-contains', categoryId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('❌ Error fetching providers:', error);
    throw error;
  }
};

// --- ServiceRequests Collection ---

/**
 * Create a new service request
 * @param requestData - Request details with linking to categoryId
 * @returns The new request ID
 */
export const createServiceRequest = async (requestData: {
  userId: string;
  categoryId: string;
  description: string;
  location: string;
  status?: string;  // Default: "pending"
}): Promise<string> => {
  try {
    const requestRef = await addDoc(collection(db, 'serviceRequests'), {
      userId: requestData.userId,
      categoryId: requestData.categoryId,
      description: requestData.description,
      location: requestData.location,
      status: requestData.status || 'pending',
      createdAt: Timestamp.now(),
      providerId: null,  // Set when accepted
      acceptedAt: null,
    });

    console.log(`✅ Service request created: ${requestRef.id}`);
    return requestRef.id;
  } catch (error) {
    console.error('❌ Error creating service request:', error);
    throw error;
  }
};

/**
 * Get service requests by user ID
 * @param userId - Firebase Auth UID
 * @returns Array of requests
 */
export const getRequestsByUser = async (userId: string): Promise<any[]> => {
  try {
    const q = query(
      collection(db, 'serviceRequests'),
      where('userId', '==', userId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('❌ Error fetching requests:', error);
    throw error;
  }
};

/**
 * Get service requests by provider ID (e.g., accepted requests)
 * @param providerId - Firebase Auth UID
 * @returns Array of requests
 */
export const getRequestsByProvider = async (providerId: string): Promise<any[]> => {
  try {
    const q = query(
      collection(db, 'serviceRequests'),
      where('providerId', '==', providerId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('❌ Error fetching requests:', error);
    throw error;
  }
};

/**
 * Accept a service request (update with providerId and status)
 * @param requestId - Service request ID
 * @param providerId - Provider's UID
 */
export const acceptServiceRequest = async (requestId: string, providerId: string): Promise<void> => {
  try {
    const requestRef = doc(db, 'serviceRequests', requestId);
    await setDoc(requestRef, {
      providerId,
      acceptedAt: Timestamp.now(),
      status: 'accepted',
    }, { merge: true });
    console.log(`✅ Request accepted by provider: ${providerId}`);
  } catch (error) {
    console.error('❌ Error accepting request:', error);
    throw error;
  }
};

// --- Auth Helper (for Login) ---

/**
 * Log in a user (for testing/auth)
 */
export const loginUser = async (email: string, password: string): Promise<FirebaseUser> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('❌ Login error:', error);
    throw error;
  }
};