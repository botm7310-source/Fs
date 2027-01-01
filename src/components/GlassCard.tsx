import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "../theme";

export function GlassCard({
  children,
  style
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.shell, style]}>
      <LinearGradient
        colors={["rgba(40,112,145,0.34)", "rgba(10,35,54,0.84)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.fill}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: "hidden",
    backgroundColor: theme.surface
  },
  fill: { padding: 15 }
});
