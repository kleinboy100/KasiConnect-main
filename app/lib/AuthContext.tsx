// app/lib/AuthContext.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth"; // Keep Firebase Auth imports
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "../../firebaseConfig";

type User = FirebaseUser | null;

type AuthContextType = {
  user: User;
  initializing: boolean;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [initializing, setInitializing] = useState(true);
  
  useEffect(() => {
    // Listen for authentication state changes
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (initializing) {
        setInitializing(false);
      }
    });
    
    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [initializing]);

  const logout = async () => {
    try {
      await signOut(auth);
      // Clear local storage profile data on logout
      if (user) {
        await AsyncStorage.removeItem(`user_profile_${user.uid}`);
      }
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  const value = useMemo(
    () => ({
      user,
      initializing,
      logout,
    }),
    [user, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}