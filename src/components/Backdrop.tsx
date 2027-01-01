import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const { width, height } = Dimensions.get("window");

function Orb({ size, left, top, delay }: { size: number; left: number; top: number; delay: number }) {
  const drift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(drift, { toValue: 1, duration: 6500, useNativeDriver: true }),
        Animated.timing(drift, { toValue: 0, duration: 6500, useNativeDriver: true })
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [delay, drift]);

  const translateY = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -34] });
  const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [0, 18] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.orb,
        { width: size, height: size, left, top, borderRadius: size / 2, transform: [{ translateY }, { translateX }] }
      ]}
    />
  );
}

export function Backdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={["#061626", "#0A2940", "#071A2C"]}
        locations={[0, 0.52, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Orb size={width * 0.8} left={-width * 0.28} top={height * 0.04} delay={0} />
      <Orb size={width * 0.65} left={width * 0.56} top={height * 0.40} delay={900} />
      <Orb size={width * 0.45} left={width * 0.06} top={height * 0.73} delay={1600} />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: "absolute",
    backgroundColor: "rgba(44, 196, 235, 0.055)",
    borderWidth: 1,
    borderColor: "rgba(110, 225, 255, 0.07)"
  }
});
