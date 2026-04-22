import "react-native-gesture-handler";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { OverlayProvider } from "./src/context/OverlayProvider";
import { UsersProvider } from "./src/context/UsersContext";
import { AuthStack, AppStack } from "./src/navigation/RootNavigator";
import { navigationRef } from "./src/navigation/router";

/* ============================================================
  FATAL ERROR PANEL
============================================================ */
function FatalErrorPanel({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <View style={styles.fatalScreen}>
      <Text style={styles.fatalTitle}>{title}</Text>
      <Text style={styles.fatalMessage}>{message}</Text>
    </View>
  );
}

/* ============================================================
   MAIN APP CONTENT
============================================================ */
function AppContent() {
  const { loading, userToken, user } = useAuth();
  const [fatalWebError, setFatalWebError] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS !== "web") return;

    if (!user) {
      document.title = "BBS Web";
      return;
    }

    document.title = `BBS - ${user.role || "Dashboard"}`;
  }, [user]);

  const authBranch = userToken && user ? "app-stack" : "auth-stack";

  /* ================================
     GLOBAL WEB ERROR HANDLING
  ================================= */
  useEffect(() => {
    if (Platform.OS !== "web") return;

    const handleWindowError = (event: ErrorEvent) => {
      const message =
        event.error?.stack ||
        event.error?.message ||
        event.message ||
        "Unknown window error";

      console.log("[RE_RENDER_TRIGGER] window.onerror", { message });
      setFatalWebError(message);
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const message =
        reason?.stack ||
        reason?.message ||
        String(reason || "Unknown promise rejection");

      console.log("[RE_RENDER_TRIGGER] window.unhandledrejection", { message });
      setFatalWebError(message);
    };

    window.addEventListener("error", handleWindowError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("error", handleWindowError);
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection
      );
    };
  }, []);

  console.log("[AppContent] render", {
    loading,
    hasToken: Boolean(userToken),
    hasUser: Boolean(user),
    authBranch,
    userType: user?.user_type ?? null,
    role: user?.role ?? user?.role_name ?? null,
    fatalWebError: fatalWebError ?? null,
  });

  /* ================================
     ERROR SCREEN
  ================================= */
  if (fatalWebError) {
    return (
      <FatalErrorPanel
        title="Web runtime error"
        message={fatalWebError}
      />
    );
  }

  /* ================================
     LOADING SCREEN
  ================================= */
  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.debugText}>Auth loading...</Text>
      </View>
    );
  }

  /* ================================
     MAIN APP
  ================================= */
  return (
    <OverlayProvider>

      {/* CRITICAL FIX: FULL HEIGHT WRAPPER */}
      <View style={styles.rootContainer}>

        <NavigationContainer
          ref={navigationRef}
          linking={{
            enabled: false,
            prefixes: [],
          }}
          onReady={() => {
            const routeName =
              navigationRef.getCurrentRoute()?.name ?? "unknown";
            console.log("[NavigationContainer] ready route =", routeName);
          }}
          onStateChange={() => {
            const routeName =
              navigationRef.getCurrentRoute()?.name ?? "unknown";
            console.log("[NavigationContainer] state route =", routeName);
          }}
        >
          {userToken && user ? (
            <UsersProvider>
              <AppStack />
            </UsersProvider>
          ) : (
            <AuthStack />
          )}
        </NavigationContainer>

      </View>
    </OverlayProvider>
  );
}

/* ============================================================
   ROOT APP
============================================================ */
export default function App() {
  return (
    <GestureHandlerRootView style={styles.appRoot}>
      <SafeAreaProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/* ============================================================
    STYLES
============================================================ */
const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
  },


  /*   THIS IS THE MAIN FIX */
  rootContainer: {
    flex: 1,
    width: "100%",
  },

  loadingScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },

  debugText: {
    marginTop: 12,
    color: "#334155",
    fontSize: 12,
  },

  fatalScreen: {
    flex: 1,
    backgroundColor: "#fff7ed",
    paddingHorizontal: 20,
    paddingVertical: 32,
    justifyContent: "center",
  },

  fatalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#9a3412",
  },

  fatalMessage: {
    marginTop: 12,
    fontSize: 14,
    color: "#7c2d12",
  },

});
