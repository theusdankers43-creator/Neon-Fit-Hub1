import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Colors } from "@/constants/colors";
import { Exercise } from "@/context/WorkoutContext";

const C = Colors.dark;

interface Props {
  exercise: Exercise;
  onDelete: (id: string) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function extractYouTubeId(url: string): string | null {
  const regex =
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i;
  const match = url.match(regex);
  return match ? match[1] : null;
}

export default function ExerciseCard({ exercise, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false);

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Remover Exercício", `Remover "${exercise.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () => onDelete(exercise.id),
      },
    ]);
  };

  const handleVideoPress = async () => {
    if (!exercise.videoUrl) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const supported = await Linking.canOpenURL(exercise.videoUrl);
      if (supported) {
        await Linking.openURL(exercise.videoUrl);
      } else {
        Alert.alert("Link inválido", "Não foi possível abrir o vídeo.");
      }
    } catch {
      Alert.alert("Erro", "Não foi possível abrir o link do vídeo.");
    }
  };

  const videoId = extractYouTubeId(exercise.videoUrl || "");

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconBadge}>
            <Feather name="activity" size={16} color={C.accent} />
          </View>
          <View>
            <Text style={styles.name}>{exercise.name}</Text>
            <Text style={styles.date}>{formatDate(exercise.date)}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
            <Feather name="trash-2" size={16} color={C.textMuted} />
          </TouchableOpacity>
          <Feather
            name={expanded ? "chevron-up" : "chevron-down"}
            size={18}
            color={C.textSecondary}
          />
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{exercise.weight}</Text>
          <Text style={styles.statLabel}>kg</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{exercise.reps}</Text>
          <Text style={styles.statLabel}>reps</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{exercise.sets}</Text>
          <Text style={styles.statLabel}>séries</Text>
        </View>
      </View>

      {expanded && (
        <View style={styles.expandedContent}>
          {exercise.notes ? (
            <Text style={styles.notes}>{exercise.notes}</Text>
          ) : null}

          {exercise.videoUrl ? (
            <TouchableOpacity
              style={styles.videoBtn}
              onPress={handleVideoPress}
              activeOpacity={0.8}
            >
              <Feather name="youtube" size={16} color={C.accent} />
              <Text style={styles.videoBtnText}>
                {videoId ? `Ver vídeo (${videoId.substring(0, 8)}...)` : "Abrir vídeo"}
              </Text>
              <Feather name="external-link" size={14} color={C.accentDim} />
            </TouchableOpacity>
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: 16,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: `${C.accent}15`,
    borderWidth: 1,
    borderColor: `${C.accent}30`,
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: C.text,
    fontFamily: Platform.OS === "ios" ? "System" : undefined,
  },
  date: {
    fontSize: 12,
    color: C.textMuted,
    marginTop: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  deleteBtn: {
    padding: 4,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surfaceElevated,
    borderRadius: 12,
    padding: 12,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: C.accent,
  },
  statLabel: {
    fontSize: 11,
    color: C.textMuted,
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: C.border,
  },
  expandedContent: {
    marginTop: 12,
    gap: 10,
  },
  notes: {
    fontSize: 14,
    color: C.textSecondary,
    lineHeight: 20,
  },
  videoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: `${C.accent}10`,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: `${C.accent}25`,
  },
  videoBtnText: {
    flex: 1,
    fontSize: 14,
    color: C.accent,
    fontWeight: "600",
  },
});
