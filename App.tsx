import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Session } from "@supabase/supabase-js";
import { supabase } from "./src/lib/supabase";
import { theme } from "./src/theme";
import { Backdrop } from "./src/components/Backdrop";
import { AuthScreen } from "./src/screens/AuthScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { CreateListingScreen } from "./src/screens/CreateListingScreen";
import { ListingDetailsScreen } from "./src/screens/ListingDetailsScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { Listing } from "./src/types";

type Tab = "home" | "profile";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<Tab>("home");
  const [screen, setScreen] = useState<"main" | "create" | "details">("main");
  const [selected, setSelected] = useState<Listing | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) Alert.alert("تنبيه", error.message);
      setSession(data.session);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  if (checking) {
    return <View style={styles.loading}><Backdrop /><ActivityIndicator color={theme.primary} size="large" /></View>;
  }

  return (
    <View style={styles.app}>
      <Backdrop />
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safe}>
        {!session ? <AuthScreen /> : (
          <>
            {screen === "create" ? (
              <CreateListingScreen onCancel={() => setScreen("main")} onDone={() => { setScreen("main"); setTab("home"); setRefreshKey(x => x + 1); }} />
            ) : screen === "details" && selected ? (
              <ListingDetailsScreen item={selected} onBack={() => setScreen("main")} />
            ) : (
              <>
                <View style={styles.content}>
                  {tab === "home" ? (
                    <HomeScreen refreshKey={refreshKey} onCreate={() => setScreen("create")} onOpenListing={item => { setSelected(item); setScreen("details"); }} />
                  ) : <ProfileScreen />}
                </View>
                <View style={styles.nav}>
                  <Pressable onPress={() => setTab("profile")} style={styles.navItem}>
                    <Ionicons name={tab === "profile" ? "person" : "person-outline"} size={22} color={tab === "profile" ? theme.primary : theme.muted} />
                    <Text style={[styles.navText, tab === "profile" && styles.navActive]}>حسابي</Text>
                  </Pressable>
                  <Pressable onPress={() => { setTab("home"); setScreen("main"); }} style={styles.navItem}>
                    <Ionicons name={tab === "home" ? "storefront" : "storefront-outline"} size={22} color={tab === "home" ? theme.primary : theme.muted} />
                    <Text style={[styles.navText, tab === "home" && styles.navActive]}>السوق</Text>
                  </Pressable>
                </View>
              </>
            )}
          </>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: theme.bg },
  safe: { flex: 1 },
  content: { flex: 1 },
  loading: { flex: 1, backgroundColor: theme.bg, alignItems: "center", justifyContent: "center" },
  nav: { flexDirection: "row", justifyContent: "space-around", paddingTop: 10, paddingBottom: 7, borderTopWidth: 1, borderTopColor: theme.border, backgroundColor: "rgba(4,20,32,0.88)" },
  navItem: { alignItems: "center", gap: 3, minWidth: 80 },
  navText: { color: theme.muted, fontSize: 11, fontWeight: "700" },
  navActive: { color: theme.primary }
});
