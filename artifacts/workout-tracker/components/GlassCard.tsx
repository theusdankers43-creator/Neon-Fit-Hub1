import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

import { C } from "@/constants/colors";

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  accentColor?: string;
  noBorder?: boolean;
}

export default function GlassCard({ children, style, accentColor, noBorder }: Props) {
  return (
    <View style={[styles.wrapper, noBorder && styles.noBorder, style]}>
      <LinearGradient
        colors={["rgba(255,255,255,0.06)", "rgba(255,255,255,0.02)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.inner,
          accentColor && { borderColor: `${accentColor}30` },
        ]}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.bgGlassBorder,
  },
  noBorder: {
    borderWidth: 0,
  },
  inner: {
    padding: 16,
  },
});
