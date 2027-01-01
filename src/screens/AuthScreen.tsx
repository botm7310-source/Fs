import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { supabase } from "../lib/supabase";
import { theme } from "../theme";
import { GlassCard } from "../components/GlassCard";
import { friendlyError } from "../utils/format";

export function AuthScreen() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim() || password.length < 6) {
      Alert.alert("تأكد من المعلومات", "اكتب إيميل صحيح وكلمة مرور من 6 أحرف على الأقل.");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      Alert.alert("الاسم مطلوب", "اكتب اسمك حتى يعرفك البائعين.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { display_name: name.trim() } }
        });
        if (error) throw error;
        Alert.alert("تم إنشاء الحساب", "إذا طلب منك تأكيد الإيميل، افتح رسالة التأكيد وبعدها سجل دخول.");
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password
        });
        if (error) throw error;
      }
    } catch (error) {
      Alert.alert("تعذر إكمال العملية", friendlyError(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.root}>
      <View style={styles.hero}>
        <LinearGradient colors={["#62E4F6", "#168EBB"]} style={styles.logo}>
          <Text style={styles.logoText}>م</Text>
        </LinearGradient>
        <Text style={styles.brand}>مجر أبو أسد</Text>
        <Text style={styles.tagline}>بيع واشتري براحتك… والسوق يمّك 🇮🇶</Text>
      </View>
      <GlassCard>
        <Text style={styles.heading}>{mode === "login" ? "هلا بيك من جديد" : "خل نفتحلك حساب"}</Text>
        <Text style={styles.sub}>{mode === "login" ? "سجّل دخولك حتى تتابع السوق" : "انضم للسوق واعرض أغراضك"}</Text>
        {mode === "signup" && <TextInput value={name} onChangeText={setName} placeholder="اسمك الكامل" placeholderTextColor={theme.muted} style={styles.input} />}
        <TextInput value={email} onChangeText={setEmail} placeholder="البريد الإلكتروني" placeholderTextColor={theme.muted} autoCapitalize="none" keyboardType="email-address" style={styles.input} />
        <TextInput value={password} onChangeText={setPassword} placeholder="كلمة المرور (6 أحرف على الأقل)" placeholderTextColor={theme.muted} secureTextEntry style={styles.input} />
        <Pressable disabled={busy} onPress={submit} style={styles.button}>
          <Text style={styles.buttonText}>{busy ? "لحظة..." : mode === "login" ? "تسجيل الدخول" : "إنشاء حساب"}</Text>
        </Pressable>
        <Pressable onPress={() => setMode(mode === "login" ? "signup" : "login")}>
          <Text style={styles.switch}>{mode === "login" ? "ما عندك حساب؟ أنشئ حساب جديد" : "عندك حساب؟ سجّل دخولك"}</Text>
        </Pressable>
      </GlassCard>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", padding: 22 },
  hero: { alignItems: "center", marginBottom: 30 },
  logo: { width: 78, height: 78, borderRadius: 27, alignItems: "center", justifyContent: "center", shadowOpacity: 0.3, shadowRadius: 18, shadowColor: "#39D8F4" },
  logoText: { fontSize: 42, fontWeight: "900", color: "#062033" },
  brand: { color: theme.text, fontSize: 29, fontWeight: "900", marginTop: 13 },
  tagline: { color: theme.muted, marginTop: 7, fontSize: 13 },
  heading: { color: theme.text, fontSize: 22, fontWeight: "800", textAlign: "right" },
  sub: { color: theme.muted, textAlign: "right", marginTop: 5, marginBottom: 18 },
  input: { backgroundColor: "rgba(2,16,29,0.55)", borderColor: theme.border, borderWidth: 1, borderRadius: 15, padding: 14, color: theme.text, textAlign: "right", marginBottom: 11 },
  button: { backgroundColor: theme.primary, borderRadius: 15, padding: 15, alignItems: "center", marginTop: 5 },
  buttonText: { color: "#042033", fontSize: 16, fontWeight: "900" },
  switch: { color: theme.primary, textAlign: "center", marginTop: 17, fontWeight: "700" }
});
