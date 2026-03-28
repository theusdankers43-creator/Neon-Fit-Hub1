import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AddExerciseSheet from "@/components/AddExerciseSheet";
import ExerciseCard from "@/components/ExerciseCard";
import { C } from "@/constants/colors";
import { WorkoutSplit, useWorkout } from "@/context/WorkoutContext";

const SPLITS: {
  key: WorkoutSplit;
  label: string;
  subtitle: string;
  color: string;
  icon: keyof typeof Feather.glyphMap;
}[] = [
  { key: "A", label: "Treino A", subtitle: "Peito · Tríceps · Ombro", color: C.trainA, icon: "target" },
  { key: "B", label: "Treino B", subtitle: "Costas · Bíceps · Trapézio", color: C.trainB, icon: "layers" },
  { key: "C", label: "Treino C", subtitle: "Pernas · Glúteos · Panturrilha", color: C.trainC, icon: "chevrons-down" },
];

export default function TreinosScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [activeSplit, setActiveSplit] = useState<WorkoutSplit>("A");
  const [showAdd, setShowAdd] = useState(false);
  const { getExercisesBySplit } = useWorkout();

  const current = SPLITS.find((s) => s.key === activeSplit)!;
  const exercises = getExercisesBySplit(activeSplit);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 8, paddingBottom: Platform.OS === "web" ? 120 : 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.pageEye}>DIVISÃO DE TREINO</Text>
            <Text style={styles.pageTitle}>Exercícios</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setShowAdd(true);
            }}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[current.color, `${current.color}99`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.addBtn}
            >
              <Feather name="plus" size={22} color={C.bg} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.splitTabs}>
          {SPLITS.map((s) => (
            <TouchableOpacity
              key={s.key}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveSplit(s.key);
              }}
              style={[
                styles.splitTab,
                activeSplit === s.key && {
                  borderColor: `${s.color}60`,
                  backgroundColor: `${s.color}12`,
                },
              ]}
              activeOpacity={0.8}
            >
              <Feather
                name={s.icon}
                size={16}
                color={activeSplit === s.key ? s.color : C.textMuted}
              />
              <Text
                style={[
                  styles.splitTabText,
                  { color: activeSplit === s.key ? s.color : C.textMuted },
                ]}
              >
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.splitBanner, { borderColor: `${current.color}25` }]}>
          <LinearGradient
            colors={[`${current.color}15`, `${current.color}05`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.splitBannerInner}
          >
            <View style={[styles.splitBigBadge, { backgroundColor: `${current.color}20` }]}>
              <Text style={[styles.splitBigLetter, { color: current.color }]}>
                {current.key}
              </Text>
            </View>
            <View>
              <Text style={[styles.splitBannerTitle, { color: current.color }]}>
                {current.label}
              </Text>
              <Text style={styles.splitBannerSub}>{current.subtitle}</Text>
              <Text style={styles.splitBannerCount}>
                {exercises.length} exercício{exercises.length !== 1 ? "s" : ""} registrado
                {exercises.length !== 1 ? "s" : ""}
              </Text>
            </View>
          </LinearGradient>
        </View>

        {exercises.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: `${current.color}12` }]}>
              <Feather name="activity" size={38} color={current.color} />
            </View>
            <Text style={styles.emptyTitle}>Nenhum exercício no Treino {activeSplit}</Text>
            <Text style={styles.emptyText}>
              Toque no{" "}
              <Text style={{ color: current.color, fontWeight: "700" }}>+</Text> para adicionar
            </Text>
          </View>
        ) : (
          exercises.map((ex) => (
            <ExerciseCard key={ex.id} exercise={ex} accentColor={current.color} />
          ))
        )}
      </ScrollView>

      <AddExerciseSheet
        visible={showAdd}
        split={activeSplit}
        accentColor={current.color}
        onClose={() => setShowAdd(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20 },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  pageEye: {
    fontSize: 10,
    fontWeight: "800",
    color: C.textMuted,
    letterSpacing: 2,
    marginBottom: 4,
  },
  pageTitle: { fontSize: 28, fontWeight: "900", color: C.text },
  addBtn: {
    width: 50,
    height: 50,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  splitTabs: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  splitTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  splitTabText: {
    fontSize: 13,
    fontWeight: "700",
  },
  splitBanner: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 20,
  },
  splitBannerInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
  },
  splitBigBadge: {
    width: 54,
    height: 54,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  splitBigLetter: { fontSize: 28, fontWeight: "900" },
  splitBannerTitle: { fontSize: 18, fontWeight: "800" },
  splitBannerSub: { fontSize: 13, color: C.textSub, marginTop: 2 },
  splitBannerCount: { fontSize: 12, color: C.textMuted, marginTop: 4 },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 14,
  },
  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: C.text, textAlign: "center" },
  emptyText: { fontSize: 14, color: C.textSub, textAlign: "center" },
});
