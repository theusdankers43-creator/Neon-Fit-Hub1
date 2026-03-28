import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import StatCard from "@/components/StatCard";
import ExerciseCard from "@/components/ExerciseCard";
import { Colors } from "@/constants/colors";
import { useWorkout } from "@/context/WorkoutContext";

const C = Colors.dark;

function formatLastWorkout(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
  });
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { exercises, removeExercise, totalWorkouts, totalExercises, lastWorkoutDate, isLoading } =
    useWorkout();

  const recentExercises = exercises.slice(0, 5);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: topPadding }]}>
        <ActivityIndicator size="large" color={C.accent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 12, paddingBottom: bottomPadding + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroSection}>
        <Text style={styles.greeting}>{getGreeting()},</Text>
        <Text style={styles.heroTitle}>Atleta 💪</Text>
        <Text style={styles.heroSub}>Vamos superar seus limites hoje?</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          icon="calendar"
          value={totalWorkouts}
          label="Treinos"
          color={C.accent}
        />
        <StatCard
          icon="zap"
          value={totalExercises}
          label="Exercícios"
          color={C.success}
        />
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          icon="clock"
          value={formatLastWorkout(lastWorkoutDate)}
          label="Último Treino"
          color={C.warning}
        />
        <StatCard
          icon="camera"
          value={totalExercises > 0 ? "Ativo" : "Inativo"}
          label="Status"
          color={totalExercises > 0 ? C.success : C.textMuted}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Exercícios Recentes</Text>
        <TouchableOpacity
          onPress={() => router.navigate("/(tabs)/exercises")}
          activeOpacity={0.7}
        >
          <Text style={styles.seeAll}>Ver todos</Text>
        </TouchableOpacity>
      </View>

      {recentExercises.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Feather name="activity" size={36} color={C.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>Nenhum exercício ainda</Text>
          <Text style={styles.emptyText}>
            Registre seu primeiro exercício na aba Exercícios
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => router.navigate("/(tabs)/exercises")}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={16} color={C.background} />
            <Text style={styles.emptyButtonText}>Adicionar Exercício</Text>
          </TouchableOpacity>
        </View>
      ) : (
        recentExercises.map((ex) => (
          <ExerciseCard key={ex.id} exercise={ex} onDelete={removeExercise} />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: C.background,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  content: {
    paddingHorizontal: 20,
  },
  heroSection: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: C.textSecondary,
    fontWeight: "500",
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: C.text,
    marginTop: 2,
  },
  heroSub: {
    fontSize: 14,
    color: C.textMuted,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: C.text,
  },
  seeAll: {
    fontSize: 14,
    color: C.accent,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 10,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: C.surfaceElevated,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: C.text,
  },
  emptyText: {
    fontSize: 14,
    color: C.textSecondary,
    textAlign: "center",
    paddingHorizontal: 30,
    lineHeight: 20,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.accent,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 8,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: C.background,
  },
});
