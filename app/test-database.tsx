import { Slot, useRouter, usePathname } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "./lib/AuthContext";

function AuthGate() {
  const { user, initializing } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (initializing) return;

    const onAuthRoutes = pathname === "/login" || pathname === "/signup";

    // If the user is not signed in and not on a public route,
    // redirect to the login page.
    if (!user && !onAuthRoutes) {
      router.replace("/login");
    }
    // If the user is signed in and on a public route,
    // redirect to the home page.
    else if (user && onAuthRoutes) {
      router.replace("/");
    }
  }, [user, initializing, pathname]);

  if (initializing) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}
