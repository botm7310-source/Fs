import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";
import { Listing, Category } from "../types";
import { theme } from "../theme";
import { ListingCard } from "../components/ListingCard";
import { formatIQD } from "../utils/format";

const categories: Category[] = ["الكل", "سيارات", "موبايلات", "إلكترونيات", "عقارات", "أثاث", "ملابس", "أخرى"];

export function HomeScreen({
  onCreate,
  onOpenListing,
  refreshKey
}: {
  onCreate: () => void;
  onOpenListing: (listing: Listing) => void;
  refreshKey: number;
}) {
  const [items, setItems] = useState<Listing[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [category, setCategory] = useState<Category>("الكل");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("listings")
      .select("id,user_id,title,description,price_iqd,category,city,image_urls,created_at,profiles(display_name,phone)")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      Alert.alert("ما قدرنا نحمّل السوق", error.message);
    } else {
      setItems((data ?? []) as Listing[]);
    }
    const { data: favs } = await supabase.from("favorites").select("listing_id");
    setSaved((favs ?? []).map((x: { listing_id: string }) => x.listing_id));
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { load(); }, [load, refreshKey]);

  const filtered = useMemo(() => items.filter(item => {
    const categoryMatch = category === "الكل" || item.category === category;
    const searchMatch = `${item.title} ${item.description ?? ""} ${item.city}`.toLowerCase().includes(search.trim().toLowerCase());
    return categoryMatch && searchMatch;
  }), [items, category, search]);

  async function toggleFavorite(id: string) {
    const wasSaved = saved.includes(id);
    setSaved(current => wasSaved ? current.filter(x => x !== id) : [...current, id]);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const result = wasSaved
      ? await supabase.from("favorites").delete().eq("listing_id", id).eq("user_id", userData.user.id)
      : await supabase.from("favorites").insert({ listing_id: id, user_id: userData.user.id });
    if (result.error) {
      setSaved(current => wasSaved ? [...current, id] : current.filter(x => x !== id));
      Alert.alert("تعذر حفظ المفضلة", result.error.message);
    }
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>مجر أبو أسد</Text>
          <Text style={styles.subtitle}>السوق العراقي… كلشي بمكان واحد</Text>
        </View>
        <Pressable onPress={onCreate} style={styles.addButton}>
          <Ionicons name="add" size={23} color="#052236" />
        </Pressable>
      </View>
      <View style={styles.search}>
        <Ionicons name="search" color={theme.muted} size={19} />
        <TextInput value={search} onChangeText={setSearch} placeholder="شنو دا تدور عليه؟" placeholderTextColor={theme.muted} style={styles.searchInput} />
      </View>
      <FlatList
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        data={categories}
        keyExtractor={x => x}
        contentContainerStyle={styles.categories}
        renderItem={({ item }) => (
          <Pressable onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipActive]}>
            <Text style={[styles.chipText, category === item && styles.chipTextActive]}>{item}</Text>
          </Pressable>
        )}
      />
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>أحدث الإعلانات</Text>
        <Text style={styles.count}>{filtered.length} إعلان</Text>
      </View>
      {loading ? <ActivityIndicator color={theme.primary} style={{ marginTop: 45 }} /> : (
        <FlatList
          data={filtered}
          numColumns={2}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.grid}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.primary} />}
          renderItem={({ item }) => (
            <ListingCard item={item} onPress={() => onOpenListing(item)} saved={saved.includes(item.id)} onToggleSave={() => toggleFavorite(item.id)} />
          )}
          ListEmptyComponent={<Text style={styles.empty}>ماكو إعلانات بهالقسم حالياً. كن أول واحد ينشر! ✨</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 14 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingTop: 12, paddingBottom: 17 },
  brand: { color: theme.text, fontSize: 24, fontWeight: "900", textAlign: "right" },
  subtitle: { color: theme.muted, fontSize: 11, textAlign: "right", marginTop: 4 },
  addButton: { width: 45, height: 45, borderRadius: 16, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center" },
  search: { flexDirection: "row-reverse", alignItems: "center", backgroundColor: "rgba(11,43,63,0.8)", borderWidth: 1, borderColor: theme.border, borderRadius: 16, paddingHorizontal: 13, height: 49 },
  searchInput: { flex: 1, color: theme.text, textAlign: "right", paddingHorizontal: 10 },
  categories: { paddingVertical: 14, gap: 8 },
  chip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: theme.border, backgroundColor: "rgba(10,35,53,0.65)" },
  chipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  chipText: { color: theme.muted, fontSize: 12, fontWeight: "700" },
  chipTextActive: { color: "#042236" },
  sectionHead: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginBottom: 5 },
  sectionTitle: { color: theme.text, fontSize: 17, fontWeight: "800" },
  count: { color: theme.muted, fontSize: 11 },
  grid: { paddingBottom: 24 },
  empty: { color: theme.muted, textAlign: "center", marginTop: 55, paddingHorizontal: 25, lineHeight: 25 }
});
