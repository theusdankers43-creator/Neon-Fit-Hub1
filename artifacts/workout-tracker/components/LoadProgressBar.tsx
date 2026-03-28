import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useEffect } from "react";

import { C } from "@/constants/colors";

interface Props {
  current: number;
  target: number;
  unit?: string;
  accentColor?: string;
}

export default function LoadProgressBar({
  current,
  target,
  unit = "kg",
  accentColor = C.neon,
}: Props) {
  const pct = target > 0 ? Math.min(current / target, 1) : 0;
  const pctDisplay = Math.round(pct * 100);

  const animWidth = useSharedValue(0);

  useEffect(() => {
    animWidth.value = withTiming(pct, {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    });
  }, [pct]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${animWidth.value * 100}%` as `${number}%`,
  }));

  const barColor =
    pct >= 1
      ? C.green
      : pct >= 0.7
      ? accentColor
      : pct >= 0.4
      ? C.orange
      : C.textMuted;

  return (
    <View style={styles.container}>
      <View style={styles.labels}>
        <View>
          <Text style={styles.labelSmall}>CARGA ATUAL</Text>
          <Text style={[styles.loadValue, { color: accentColor }]}>
            {current}
            <Text style={styles.unit}> {unit}</Text>
          </Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.labelSmall}>META</Text>
          <Text style={styles.loadValueTarget}>
            {target}
            <Text style={styles.unit}> {unit}</Text>
          </Text>
        </View>
      </View>
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, barStyle, { backgroundColor: barColor }]}
        />
        <View
          style={[
            styles.glow,
            { backgroundColor: `${barColor}30` },
            barStyle,
          ]}
        />
      </View>
      <View style={styles.pctRow}>
        <Text style={[styles.pctText, { color: barColor }]}>{pctDisplay}%</Text>
        <Text style={styles.pctSub}>
          {pct >= 1 ? "Meta atingida! 🎯" : `Faltam ${target - current} ${unit}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  labelSmall: {
    fontSize: 10,
    fontWeight: "700",
    color: C.textMuted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  loadValue: {
    fontSize: 22,
    fontWeight: "800",
  },
  loadValueTarget: {
    fontSize: 16,
    fontWeight: "600",
    color: C.textSub,
  },
  unit: {
    fontSize: 13,
    fontWeight: "500",
    color: C.textSub,
  },
  track: {
    height: 8,
    backgroundColor: C.surfaceHigh,
    borderRadius: 100,
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    height: "100%",
    borderRadius: 100,
  },
  glow: {
    position: "absolute",
    height: "100%",
    borderRadius: 100,
    top: 0,
  },
  pctRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pctText: {
    fontSize: 13,
    fontWeight: "700",
  },
  pctSub: {
    fontSize: 12,
    color: C.textMuted,
  },
});
