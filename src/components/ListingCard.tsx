import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GlassCard } from "./GlassCard";
import { Listing } from "../types";
import { formatIQD } from "../utils/format";
import { theme } from "../theme";

export function ListingCard({
  item,
  onPress,
  saved,
  onToggleSave
}: {
  item: Listing;
  onPress: () => void;
  saved: boolean;
  onToggleSave: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.pressable}>
      <GlassCard style={styles.card}>
        <View style={styles.imageWrap}>
          {item.image_urls?.[0] ? (
            <Image source={{ uri: item.image_urls[0] }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="image-outline" size={36} color={theme.muted} />
            </View>
          )}
          <Pressable onPress={onToggleSave} hitSlop={10} style={styles.save}>
            <Ionicons name={saved ? "heart" : "heart-outline"} size={21} color={saved ? "#FF8290" : "#FFFFFF"} />
          </Pressable>
          <View style={styles.category}><Text style={styles.categoryText}>{item.category}</Text></View>
        </View>
        <Text numberOfLines={1} style={styles.title}>{item.title}</Text>
        <Text style={styles.price}>{formatIQD(item.price_iqd)}</Text>
        <View style={styles.meta}>
          <Ionicons name="location-outline" size={14} color={theme.muted} />
          <Text style={styles.metaText}>{item.city || "العراق"}</Text>
        </View>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { flex: 1, maxWidth: "50%" },
  card: { margin: 5, flex: 1 },
  imageWrap: { height: 132, borderRadius: 17, overflow: "hidden", position: "relative", backgroundColor: "#17364D" },
  image: { width: "100%", height: "100%" },
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center" },
  save: { position: "absolute", top: 8, right: 8, backgroundColor: "rgba(2,14,25,0.55)", padding: 7, borderRadius: 30 },
  category: { position: "absolute", bottom: 8, right: 8, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20, backgroundColor: "rgba(4,20,33,0.75)" },
  categoryText: { color: "#EAFBFF", fontSize: 10 },
  title: { color: theme.text, fontSize: 14, fontWeight: "700", marginTop: 11, textAlign: "right" },
  price: { color: theme.primary, fontSize: 14, fontWeight: "800", marginTop: 6, textAlign: "right" },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 4, marginTop: 7 },
  metaText: { color: theme.muted, fontSize: 11 }
});
