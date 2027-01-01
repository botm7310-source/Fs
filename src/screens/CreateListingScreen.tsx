import React, { useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";
import { theme } from "../theme";
import { GlassCard } from "../components/GlassCard";
import { friendlyError } from "../utils/format";

const categories = ["سيارات", "موبايلات", "إلكترونيات", "عقارات", "أثاث", "ملابس", "أخرى"];

export function CreateListingScreen({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [city, setCity] = useState("بغداد");
  const [category, setCategory] = useState("أخرى");
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function chooseImages() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("إذن الصور", "اسمحلنا بالوصول للصور حتى تختار صور إعلانك.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: 5,
      quality: 0.78
    });
    if (!result.canceled) setImages(result.assets.map(asset => asset.uri).slice(0, 5));
  }

  async function publish() {
    const numericPrice = Number(price.replace(/[,\s]/g, ""));
    if (title.trim().length < 3) return Alert.alert("العنوان قصير", "اكتب اسم الغرض بشكل أوضح.");
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) return Alert.alert("السعر غير صحيح", "اكتب السعر بالدينار العراقي.");
    if (!images.length) return Alert.alert("الصورة مطلوبة", "ضيف صورة وحدة على الأقل حتى يكون إعلانك أوضح.");
    setBusy(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("سجّل دخولك أولاً.");
      const urls: string[] = [];
      for (let i = 0; i < images.length; i++) {
        const response = await fetch(images[i]);
        const blob = await response.blob();
        const path = `${auth.user.id}/${Date.now()}-${i}.jpg`;
        const { error: uploadError } = await supabase.storage.from("listing-images").upload(path, blob, {
          contentType: "image/jpeg",
          upsert: false
        });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("listing-images").getPublicUrl(path);
        urls.push(data.publicUrl);
      }
      const { error } = await supabase.from("listings").insert({
        user_id: auth.user.id,
        title: title.trim(),
        description: description.trim(),
        price_iqd: Math.round(numericPrice),
        category,
        city: city.trim() || "العراق",
        image_urls: urls,
        status: "active"
      });
      if (error) throw error;
      Alert.alert("تم نشر إعلانك 🎉", "إعلانك صار ظاهر بالسوق.");
      onDone();
    } catch (error) {
      Alert.alert("ما تم النشر", friendlyError(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.root} keyboardShouldPersistTaps="handled">
      <View style={styles.top}>
        <Pressable onPress={onCancel}><Ionicons name="arrow-forward" size={24} color={theme.text} /></Pressable>
        <Text style={styles.heading}>إضافة إعلان جديد</Text>
      </View>
      <Text style={styles.hint}>خلّي غرضك يوصل للمشتري المناسب ✨</Text>
      <GlassCard>
        <Text style={styles.label}>صور الغرض (حد أقصى 5)</Text>
        <Pressable onPress={chooseImages} style={styles.photoPicker}>
          {images.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {images.map(uri => <Image key={uri} source={{ uri }} style={styles.preview} />)}
            </ScrollView>
          ) : (
            <>
              <Ionicons name="cloud-upload-outline" size={33} color={theme.primary} />
              <Text style={styles.photoText}>اضغط هنا واختار الصور</Text>
              <Text style={styles.small}>الصورة الواضحة تبيع أسرع</Text>
            </>
          )}
        </Pressable>
        <Text style={styles.label}>اسم الغرض</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="مثلاً: آيفون 14 برو" placeholderTextColor={theme.muted} style={styles.input} />
        <Text style={styles.label}>السعر بالدينار العراقي</Text>
        <TextInput value={price} onChangeText={setPrice} placeholder="مثلاً: 750000" placeholderTextColor={theme.muted} keyboardType="number-pad" style={styles.input} />
        <Text style={styles.label}>التصنيف</Text>
        <View style={styles.categories}>
          {categories.map(item => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.cat, category === item && styles.catActive]}><Text style={[styles.catText, category === item && styles.catTextActive]}>{item}</Text></Pressable>)}
        </View>
        <Text style={styles.label}>المحافظة / المدينة</Text>
        <TextInput value={city} onChangeText={setCity} placeholder="بغداد" placeholderTextColor={theme.muted} style={styles.input} />
        <Text style={styles.label}>تفاصيل إضافية</Text>
        <TextInput value={description} onChangeText={setDescription} placeholder="اكتب حالة الغرض ومواصفاته..." placeholderTextColor={theme.muted} multiline numberOfLines={4} style={[styles.input, styles.multiline]} />
        <Pressable disabled={busy} onPress={publish} style={styles.publish}>
          <Text style={styles.publishText}>{busy ? "دا نرفع إعلانك..." : "نشر الإعلان بالسوق"}</Text>
        </Pressable>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 16, paddingBottom: 40 },
  top: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  heading: { color: theme.text, fontSize: 21, fontWeight: "900" },
  hint: { color: theme.muted, textAlign: "right", marginTop: 8, marginBottom: 17 },
  label: { color: theme.text, textAlign: "right", fontWeight: "700", marginTop: 13, marginBottom: 8 },
  photoPicker: { minHeight: 140, borderWidth: 1, borderStyle: "dashed", borderColor: theme.primary, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(30,130,160,0.10)", padding: 10 },
  photoText: { color: theme.text, fontWeight: "700", marginTop: 8 },
  small: { color: theme.muted, fontSize: 11, marginTop: 4 },
  preview: { width: 105, height: 110, borderRadius: 13, marginHorizontal: 4 },
  input: { backgroundColor: "rgba(2,16,29,0.58)", borderColor: theme.border, borderWidth: 1, borderRadius: 14, color: theme.text, padding: 13, textAlign: "right" },
  categories: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 7 },
  cat: { borderWidth: 1, borderColor: theme.border, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  catActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  catText: { color: theme.muted, fontSize: 12 },
  catTextActive: { color: "#052236", fontWeight: "800" },
  multiline: { minHeight: 95, textAlignVertical: "top" },
  publish: { backgroundColor: theme.primary, padding: 15, borderRadius: 15, alignItems: "center", marginTop: 20 },
  publishText: { color: "#052236", fontWeight: "900", fontSize: 16 }
});
