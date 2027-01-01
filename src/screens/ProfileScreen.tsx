import React, { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";
import { theme } from "../theme";
import { GlassCard } from "../components/GlassCard";

export function ProfileScreen() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("مستخدم مجر أبو أسد");
  const [count, setCount] = useState(0);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setEmail(data.user.email ?? "");
        setName(data.user.user_metadata?.display_name ?? "مستخدم مجر أبو أسد");
        const { count: total } = await supabase.from("listings").select("*", { count: "exact", head: true }).eq("user_id", data.user.id);
        setCount(total ?? 0);
      }
    }
    load();
  }, []);

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert("تعذر تسجيل الخروج", error.message);
  }

  return (
    <View style={styles.root}>
      <Text style={styles.heading}>حسابي</Text>
      <GlassCard style={styles.card}>
        <View style={styles.avatar}><Ionicons name="person" size={34} color="#062236" /></View>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{email}</Text>
        <View style={styles.stats}>
          <View><Text style={styles.number}>{count}</Text><Text style={styles.statLabel}>إعلاناتي</Text></View>
        </View>
      </GlassCard>
      <Pressable style={styles.action} onPress={() => Alert.alert("قريباً", "إدارة وتعديل الإعلانات راح تنضاف بالمرحلة التالية.")}>
        <Ionicons name="albums-outline" size={21} color={theme.primary} />
        <Text style={styles.actionText}>إعلاناتي وإدارتها</Text>
        <Ionicons name="chevron-back" size={18} color={theme.muted} />
      </Pressable>
      <Pressable style={styles.action} onPress={() => Alert.alert("مجر أبو أسد", "سوق عراقي للبيع والشراء.")}>
        <Ionicons name="information-circle-outline" size={21} color={theme.primary} />
        <Text style={styles.actionText}>عن التطبيق</Text>
        <Ionicons name="chevron-back" size={18} color={theme.muted} />
      </Pressable>
      <Pressable style={[styles.action, styles.logout]} onPress={signOut}>
        <Ionicons name="log-out-outline" size={21} color={theme.danger} />
        <Text style={[styles.actionText, { color: theme.danger }]}>تسجيل الخروج</Text>
        <View style={{ flex: 1 }} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { padding: 16, flex: 1 },
  heading: { color: theme.text, fontSize: 23, fontWeight: "900", textAlign: "right", marginBottom: 18 },
  card: { alignItems: "center", paddingVertical: 25 },
  avatar: { width: 74, height: 74, borderRadius: 26, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center" },
  name: { color: theme.text, fontSize: 18, fontWeight: "900", marginTop: 12 },
  email: { color: theme.muted, marginTop: 5 },
  stats: { marginTop: 20, borderTopWidth: 1, borderTopColor: theme.border, width: "100%", alignItems: "center", paddingTop: 15 },
  number: { color: theme.primary, fontSize: 22, fontWeight: "900", textAlign: "center" },
  statLabel: { color: theme.muted, fontSize: 12 },
  action: { flexDirection: "row-reverse", alignItems: "center", gap: 12, padding: 16, marginTop: 12, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: "rgba(10,38,58,0.7)" },
  actionText: { color: theme.text, flex: 1, textAlign: "right", fontWeight: "700" },
  logout: { marginTop: 25 }
});
