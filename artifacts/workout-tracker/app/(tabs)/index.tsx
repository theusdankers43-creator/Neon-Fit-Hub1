import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import GlassCard from "@/components/GlassCard";
import { C } from "@/constants/colors";
import { useWorkout } from "@/context/WorkoutContext";

function StatBox({
  value,
  label,
  icon,
  color,
}: {
  value: string | number;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}) {
  return (
    <View style={[styles.statBox, { borderColor: `${color}20` }]}>
      <LinearGradient
        colors={[`${color}18`, `${color}06`]}
        style={styles.statGrad}
      >
        <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
          <Feather name={icon} size={18} color={color} />
        </View>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </View>
  );
}

function SplitCard({
  split,
  label,
  color,
  count,
  icon,
}: {
  split: "A" | "B" | "C";
  label: string;
  color: string;
  count: number;
  icon: keyof typeof Feather.glyphMap;
}) {
  return (
    <TouchableOpacity
      style={[styles.splitCard, { borderColor: `${color}30` }]}
      onPress={() => router.navigate("/(tabs)/treinos")}
      activeOpacity={0.85}
    >
      <LinearGradient
        colors={[`${color}18`, `${color}06`]}
        style={styles.splitGrad}
      >
        <View style={styles.splitTop}>
          <View style={[styles.splitBadge, { backgroundColor: `${color}20` }]}>
            <Text style={[styles.splitLetter, { color }]}>{split}</Text>
          </View>
          <Feather name={icon} size={18} color={color} />
        </View>
        <Text style={styles.splitLabel}>{label}</Text>
        <Text style={[styles.splitCount, { color }]}>
          {count} exercício{count !== 1 ? "s" : ""}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const {
    isLoading,
    totalWorkouts,
    totalExercises,
    weekWorkouts,
    avgProgress,
    getExercisesBySplit,
    photos,
  } = useWorkout();

  const countA = getExercisesBySplit("A").length;
  const countB = getExercisesBySplit("B").length;
  const countC = getExercisesBySplit("C").length;
  const countD = getExercisesBySplit("D").length;
  const countE = getExercisesBySplit("E").length;

  if (isLoading) {
    return (
      <View style={[styles.loader, { paddingTop: topPad }]}>
        <ActivityIndicator color={C.neon} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: topPad + 8,
          paddingBottom: Platform.OS === "web" ? 120 : 110,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={["rgba(0,200,255,0.12)", "transparent"]}
        style={styles.heroBg}
      />

      <View style={styles.heroSection}>
        <View style={styles.heroTextBlock}>
          <Text style={styles.heroEyebrow}>MATHEUS ELITE TRAINING</Text>
          <Text style={styles.heroTitle}>Seu Progresso,{"\n"}Sua Evolução</Text>
          <Text style={styles.heroSub}>Supere seus limites a cada treino</Text>
        </View>
        <View style={[styles.heroBadge]}>
          <Feather name="zap" size={28} color={C.neon} />
        </View>
      </View>

      <View style={styles.progressSection}>
        <GlassCard accentColor={C.neon}>
          <View style={styles.progressHeader}>
            <Text style={styles.sectionTitle}>Progresso Geral</Text>
            <Text style={[styles.progressPct, { color: C.neon }]}>{avgProgress}%</Text>
          </View>
          <View style={styles.progressMainRow}>
            <View style={styles.progressLeft}>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${avgProgress}%`, backgroundColor: C.neon },
                  ]}
                />
              </View>
              <Text style={styles.progressSub}>
                Média de carga atual vs meta
              </Text>
            </View>
            <TouchableOpacity
              style={styles.lastPhotoCard}
              onPress={() => router.navigate("/(tabs)/evolution")}
              activeOpacity={0.85}
            >
              {photos.length > 0 ? (
                <>
                  <Image
                    source={{ uri: photos[photos.length - 1].uri }}
                    style={styles.lastPhotoImg}
                  />
                  <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.65)"]}
                    style={styles.lastPhotoOverlay}
                  >
                    <Text style={styles.lastPhotoLabel}>Última{"\n"}Evolução</Text>
                  </LinearGradient>
                </>
              ) : (
                <View style={styles.lastPhotoEmpty}>
                  <View style={styles.cameraIconWrap}>
                    <Feather name="camera" size={22} color={C.textMuted} />
                    <View style={styles.cameraPlusDot}>
                      <Feather name="plus" size={9} color={C.bg} />
                    </View>
                  </View>
                  <Text style={styles.lastPhotoEmptyText}>Última{"\n"}Evolução</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </GlassCard>
      </View>

      <View style={styles.statsRow}>
        <StatBox value={totalWorkouts} label="Treinos" icon="calendar" color={C.neon} />
        <StatBox value={weekWorkouts} label="Esta Semana" icon="trending-up" color={C.purple} />
        <StatBox value={totalExercises} label="Exercícios" icon="activity" color={C.green} />
        <StatBox value={photos.length} label="Fotos" icon="camera" color={C.orange} />
      </View>

      <Text style={styles.sectionTitle}>Divisão de Treino</Text>
      <View style={styles.splitsRow}>
        <SplitCard split="A" label="Peito & Tríceps" color={C.trainA} count={countA} icon="target" />
        <SplitCard split="B" label="Costas & Bíceps" color={C.trainB} count={countB} icon="layers" />
        <SplitCard split="C" label="Pernas & Glúteos" color={C.trainC} count={countC} icon="chevrons-down" />
      </View>
      <View style={[styles.splitsRow, { marginTop: 10, marginBottom: 24 }]}>
        <SplitCard split="D" label="Ombro & Core" color={C.trainD} count={countD} icon="zap" />
        <SplitCard split="E" label="Full Body & Cardio" color={C.trainE} count={countE} icon="award" />
        <View style={styles.splitCardPlaceholder} />
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Acesso Rápido</Text>
      <View style={styles.quickAccess}>
        <TouchableOpacity
          style={[styles.quickBtn, { borderColor: `${C.neon}30` }]}
          onPress={() => router.navigate("/(tabs)/treinos")}
          activeOpacity={0.85}
        >
          <LinearGradient colors={[`${C.neon}15`, `${C.neon}05`]} style={styles.quickBtnInner}>
            <Feather name="plus-circle" size={22} color={C.neon} />
            <Text style={[styles.quickBtnText, { color: C.neon }]}>Novo Exercício</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickBtn, { borderColor: `${C.green}30` }]}
          onPress={() => router.navigate("/(tabs)/evolution")}
          activeOpacity={0.85}
        >
          <LinearGradient colors={[`${C.green}15`, `${C.green}05`]} style={styles.quickBtnInner}>
            <Feather name="camera" size={22} color={C.green} />
            <Text style={[styles.quickBtnText, { color: C.green }]}>Registrar Foto</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: C.bg,
    justifyContent: "center",
    alignItems: "center",
  },
  container: { flex: 1, backgroundColor: C.bg },
  content: { paddingHorizontal: 20 },
  heroBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 260,
  },
  heroSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  heroTextBlock: { flex: 1 },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: "800",
    color: C.neon,
    letterSpacing: 2.5,
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: C.text,
    lineHeight: 34,
  },
  heroSub: {
    fontSize: 14,
    color: C.textSub,
    marginTop: 6,
  },
  heroBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: `${C.neon}12`,
    borderWidth: 1,
    borderColor: `${C.neon}30`,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    marginTop: 4,
  },
  progressSection: { marginBottom: 20 },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  progressTrack: {
    height: 10,
    backgroundColor: C.surfaceHigh,
    borderRadius: 100,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 100,
  },
  progressPct: { fontSize: 22, fontWeight: "800" },
  progressMainRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 12,
  },
  progressLeft: {
    flex: 65,
    justifyContent: "center",
    gap: 8,
  },
  progressSub: { fontSize: 12, color: C.textMuted },
  lastPhotoCard: {
    flex: 35,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: C.surface,
    minHeight: 80,
    position: "relative",
  },
  lastPhotoImg: {
    width: "100%",
    height: "100%",
    position: "absolute",
    top: 0,
    left: 0,
  },
  lastPhotoOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
    justifyContent: "flex-end",
  },
  lastPhotoLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.3,
  },
  lastPhotoEmpty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    padding: 8,
  },
  cameraIconWrap: {
    position: "relative",
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  cameraPlusDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: C.neon,
    justifyContent: "center",
    alignItems: "center",
  },
  lastPhotoEmptyText: {
    fontSize: 10,
    fontWeight: "600",
    color: C.textMuted,
    textAlign: "center",
    letterSpacing: 0.2,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  statGrad: { padding: 12, alignItems: "center", gap: 8 },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  statValue: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 9, color: C.textMuted, textTransform: "uppercase", letterSpacing: 0.5, textAlign: "center" },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: C.text,
    marginBottom: 14,
  },
  splitsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 0,
  },
  splitCardPlaceholder: {
    flex: 1,
  },
  splitCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  splitGrad: { padding: 14 },
  splitTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  splitBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  splitLetter: { fontSize: 18, fontWeight: "900" },
  splitLabel: { fontSize: 12, color: C.textSub, marginBottom: 4 },
  splitCount: { fontSize: 12, fontWeight: "700" },
  quickAccess: { flexDirection: "row", gap: 12 },
  quickBtn: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  quickBtnInner: {
    padding: 16,
    alignItems: "center",
    gap: 10,
  },
  quickBtnText: { fontSize: 13, fontWeight: "700" },
});
