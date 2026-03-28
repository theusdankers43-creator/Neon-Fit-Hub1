import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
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

export const SPLITS: {
  key: WorkoutSplit;
  label: string;
  subtitle: string;
  color: string;
  icon: keyof typeof Feather.glyphMap;
  days: string;
}[] = [
  {
    key: "A",
    label: "Treino A",
    subtitle: "Peito · Tríceps · Ombro Frontal",
    color: C.trainA,
    icon: "target",
    days: "Seg",
  },
  {
    key: "B",
    label: "Treino B",
    subtitle: "Costas · Bíceps · Trapézio",
    color: C.trainB,
    icon: "layers",
    days: "Ter",
  },
  {
    key: "C",
    label: "Treino C",
    subtitle: "Pernas · Glúteos · Panturrilha",
    color: C.trainC,
    icon: "chevrons-down",
    days: "Qua",
  },
  {
    key: "D",
    label: "Treino D",
    subtitle: "Ombro · Abdômen · Core",
    color: C.trainD,
    icon: "zap",
    days: "Qui",
  },
  {
    key: "E",
    label: "Treino E",
    subtitle: "Full Body · Cardio · Mobilidade",
    color: C.trainE,
    icon: "award",
    days: "Sex",
  },
];

export default function TreinosScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [activeSplit, setActiveSplit] = useState<WorkoutSplit>("A");
  const [showAdd, setShowAdd] = useState(false);
  const { getExercisesBySplit } = useWorkout();
  const tabScrollRef = useRef<ScrollView>(null);

  const current = SPLITS.find((s) => s.key === activeSplit)!;
  const exercises = getExercisesBySplit(activeSplit);

  const handleSplitChange = (key: WorkoutSplit, idx: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveSplit(key);
    tabScrollRef.current?.scrollTo({ x: idx * 88, animated: true });
  };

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

        {/* Scrollable Split Selector */}
        <ScrollView
          ref={tabScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.splitTabsContainer}
          style={styles.splitTabsScroll}
        >
          {SPLITS.map((s, idx) => {
            const isActive = activeSplit === s.key;
            return (
              <TouchableOpacity
                key={s.key}
                onPress={() => handleSplitChange(s.key, idx)}
                activeOpacity={0.8}
                style={styles.splitTabWrap}
              >
                <LinearGradient
                  colors={
                    isActive
                      ? [`${s.color}22`, `${s.color}0A`]
                      : ["transparent", "transparent"]
                  }
                  style={[
                    styles.splitTab,
                    isActive
                      ? { borderColor: `${s.color}55` }
                      : { borderColor: C.border },
                  ]}
                >
                  <View
                    style={[
                      styles.splitTabBadge,
                      { backgroundColor: isActive ? `${s.color}25` : C.surface },
                    ]}
                  >
                    <Text
                      style={[
                        styles.splitTabLetter,
                        { color: isActive ? s.color : C.textMuted },
                      ]}
                    >
                      {s.key}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.splitTabDay,
                      { color: isActive ? s.color : C.textMuted },
                    ]}
                  >
                    {s.days}
                  </Text>
                  {isActive && (
                    <View style={[styles.activeDot, { backgroundColor: s.color }]} />
                  )}
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Active Split Banner */}
        <View style={[styles.splitBanner, { borderColor: `${current.color}25` }]}>
          <LinearGradient
            colors={[`${current.color}18`, `${current.color}06`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.splitBannerInner}
          >
            <View style={[styles.splitBigBadge, { backgroundColor: `${current.color}20` }]}>
              <Feather name={current.icon} size={22} color={current.color} />
            </View>
            <View style={styles.splitBannerText}>
              <View style={styles.splitBannerTitleRow}>
                <Text style={[styles.splitBannerTitle, { color: current.color }]}>
                  {current.label}
                </Text>
                <View style={[styles.dayBadge, { backgroundColor: `${current.color}20`, borderColor: `${current.color}40` }]}>
                  <Text style={[styles.dayBadgeText, { color: current.color }]}>{current.days}</Text>
                </View>
              </View>
              <Text style={styles.splitBannerSub}>{current.subtitle}</Text>
              <Text style={styles.splitBannerCount}>
                {exercises.length} exercício{exercises.length !== 1 ? "s" : ""} registrado
                {exercises.length !== 1 ? "s" : ""}
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Exercises List */}
        {exercises.length === 0 ? (
          <View style={styles.emptyState}>
            <View
              style={[
                styles.emptyIconWrap,
                { backgroundColor: `${current.color}10`, borderColor: `${current.color}25` },
              ]}
            >
              <Feather name={current.icon} size={40} color={current.color} />
            </View>
            <Text style={styles.emptyTitle}>Nenhum exercício no Treino {activeSplit}</Text>
            <Text style={styles.emptyText}>
              Toque no{" "}
              <Text style={{ color: current.color, fontWeight: "700" }}>+</Text> acima para
              adicionar seu primeiro exercício
            </Text>
            <TouchableOpacity
              style={[styles.emptyAddBtn, { borderColor: `${current.color}40` }]}
              onPress={() => setShowAdd(true)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[`${current.color}20`, `${current.color}08`]}
                style={styles.emptyAddBtnInner}
              >
                <Feather name="plus-circle" size={18} color={current.color} />
                <Text style={[styles.emptyAddBtnText, { color: current.color }]}>
                  Adicionar Exercício
                </Text>
              </LinearGradient>
            </TouchableOpacity>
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
    marginBottom: 18,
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

  splitTabsScroll: { marginHorizontal: -20, marginBottom: 16 },
  splitTabsContainer: {
    paddingHorizontal: 20,
    gap: 10,
    paddingRight: 28,
  },
  splitTabWrap: {},
  splitTab: {
    width: 76,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    alignItems: "center",
    gap: 6,
    position: "relative",
  },
  splitTabBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  splitTabLetter: {
    fontSize: 20,
    fontWeight: "900",
  },
  splitTabDay: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  activeDot: {
    position: "absolute",
    bottom: 6,
    width: 4,
    height: 4,
    borderRadius: 2,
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
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  splitBannerText: { flex: 1 },
  splitBannerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 3,
  },
  splitBannerTitle: { fontSize: 17, fontWeight: "800" },
  dayBadge: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  dayBadgeText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.5 },
  splitBannerSub: { fontSize: 12, color: C.textSub },
  splitBannerCount: { fontSize: 11, color: C.textMuted, marginTop: 3 },

  emptyState: {
    alignItems: "center",
    paddingVertical: 50,
    gap: 14,
  },
  emptyIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: C.text,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    color: C.textSub,
    textAlign: "center",
    paddingHorizontal: 24,
    lineHeight: 21,
  },
  emptyAddBtn: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    marginTop: 4,
  },
  emptyAddBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
  },
  emptyAddBtnText: { fontSize: 14, fontWeight: "700" },
});
