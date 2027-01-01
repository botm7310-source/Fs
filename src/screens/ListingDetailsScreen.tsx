import React from "react";
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Listing } from "../types";
import { theme } from "../theme";
import { GlassCard } from "../components/GlassCard";
import { formatIQD } from "../utils/format";

export function ListingDetailsScreen({ item, onBack }: { item: Listing; onBack: () => void }) {
  const phone = item.profiles?.phone;
  async function contact() {
    if (!phone) {
      Alert.alert("رقم التواصل غير متوفر", "البائع ما ضاف رقم هاتفه حالياً.");
      return;
    }
    const url = `tel:${phone.replace(/[^\d+]/g, "")}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) await Linking.openURL(url);
    else Alert.alert("تعذر الاتصال", "ما قدرنا نفتح تطبيق الاتصال.");
  }
  return (
    <ScrollView contentContainerStyle={styles.root}>
      <View style={styles.header}>
        <Pressable onPress={onBack}><Ionicons name="arrow-forward" size={24} color={theme.text} /></Pressable>
        <Text style={styles.heading}>تفاصيل الإعلان</Text>
      </View>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.gallery}>
        {(item.image_urls ?? []).map((uri, i) => <Image key={`${uri}-${i}`} source={{ uri }} style={styles.image} />)}
      </ScrollView>
      <GlassCard>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.price}>{formatIQD(item.price_iqd)}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>{item.city}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.metaText}>{item.category}</Text>
        </View>
        <Text style={styles.section}>وصف الغرض</Text>
        <Text style={styles.description}>{item.description || "البائع ما أضاف وصف لهذا الإعلان."}</Text>
        <View style={styles.seller}>
          <Ionicons name="person-circle-outline" size={30} color={theme.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.sellerName}>{item.profiles?.display_name || "بائع من مجر أبو أسد"}</Text>
            <Text style={styles.metaText}>صاحب الإعلان</Text>
          </View>
        </View>
        <Pressable onPress={contact} style={styles.contact}>
          <Ionicons name="call-outline" size={19} color="#052236" />
          <Text style={styles.contactText}>اتصل بالبائع</Text>
        </Pressable>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 16, paddingBottom: 35 },
  header: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  heading: { color: theme.text, fontSize: 21, fontWeight: "900" },
  gallery: { height: 280, marginBottom: 15, borderRadius: 22 },
  image: { width: 330, height: 280, borderRadius: 22, marginRight: 8, backgroundColor: "#14334A" },
  title: { color: theme.text, fontSize: 23, fontWeight: "900", textAlign: "right" },
  price: { color: theme.primary, fontSize: 22, fontWeight: "900", textAlign: "right", marginTop: 9 },
  meta: { flexDirection: "row-reverse", gap: 8, marginTop: 9 },
  metaText: { color: theme.muted, fontSize: 12 },
  dot: { color: theme.primary },
  section: { color: theme.text, textAlign: "right", fontWeight: "800", marginTop: 24, marginBottom: 8 },
  description: { color: "#D2E3EC", textAlign: "right", lineHeight: 24 },
  seller: { flexDirection: "row-reverse", alignItems: "center", gap: 10, marginTop: 24, paddingTop: 17, borderTopWidth: 1, borderTopColor: theme.border },
  sellerName: { color: theme.text, textAlign: "right", fontWeight: "800" },
  contact: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, backgroundColor: theme.primary, borderRadius: 15, padding: 15, marginTop: 20 },
  contactText: { color: "#052236", fontWeight: "900", fontSize: 15 }
});
