import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { C } from "@/constants/colors";
import { Exercise, useWorkout } from "@/context/WorkoutContext";
import LoadProgressBar from "@/components/LoadProgressBar";

interface Props {
  exercise: Exercise;
  accentColor?: string;
}

function extractYouTubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i
  );
  return m ? m[1] : null;
}

export default function ExerciseCard({ exercise, accentColor = C.neon }: Props) {
  const { updateExercise, removeExercise } = useWorkout();
  const [expanded, setExpanded] = useState(false);
  const [editLoad, setEditLoad] = useState(false);
  const [tmpLoad, setTmpLoad] = useState(exercise.currentLoad.toString());

  const videoId = extractYouTubeId(exercise.videoUrl || "");

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Remover Exercício", `Remover "${exercise.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () => removeExercise(exercise.id),
      },
    ]);
  };

  const handleSaveLoad = async () => {
    const val = parseFloat(tmpLoad);
    if (!isNaN(val) && val >= 0) {
      await updateExercise(exercise.id, { currentLoad: val });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setEditLoad(false);
  };

  const handleVideoPress = async () => {
    if (!exercise.videoUrl) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Linking.openURL(exercise.videoUrl);
    } catch {
      Alert.alert("Erro", "Não foi possível abrir o link do vídeo.");
    }
  };

  return (
    <View style={[styles.card, { borderColor: `${accentColor}20` }]}>
      <LinearGradient
        colors={["rgba(255,255,255,0.04)", "rgba(255,255,255,0.01)"]}
        style={styles.gradient}
      >
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setExpanded(!expanded);
          }}
          activeOpacity={0.9}
        >
          <View style={styles.header}>
            <View style={[styles.iconBadge, { backgroundColor: `${accentColor}15`, borderColor: `${accentColor}30` }]}>
              <Feather name="activity" size={18} color={accentColor} />
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              <Text style={styles.muscleGroup}>{exercise.muscleGroup}</Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
                <Feather name="trash-2" size={15} color={C.textMuted} />
              </TouchableOpacity>
              <View style={[styles.chevron, expanded && styles.chevronUp]}>
                <Feather name="chevron-down" size={18} color={C.textSub} />
              </View>
            </View>
          </View>

          <View style={styles.quickStats}>
            <View style={styles.statChip}>
              <Text style={[styles.statNum, { color: accentColor }]}>{exercise.sets}</Text>
              <Text style={styles.statLbl}>Séries</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={[styles.statNum, { color: accentColor }]}>{exercise.reps}</Text>
              <Text style={styles.statLbl}>Reps</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={[styles.statNum, { color: accentColor }]}>{exercise.restSeconds}s</Text>
              <Text style={styles.statLbl}>Descanso</Text>
            </View>
            <View style={[styles.statChip, { flex: 1.5 }]}>
              <Text style={[styles.statNum, { color: accentColor }]}>{exercise.currentLoad}kg</Text>
              <Text style={styles.statLbl}>Carga</Text>
            </View>
          </View>
        </TouchableOpacity>

        {expanded && (
          <View style={styles.expandBody}>
            <View style={styles.divider} />

            <LoadProgressBar
              current={exercise.currentLoad}
              target={exercise.targetLoad}
              accentColor={accentColor}
            />

            <View style={styles.divider} />

            <View style={styles.loadEditRow}>
              <Text style={styles.editLabel}>Atualizar Carga Atual</Text>
              {editLoad ? (
                <View style={styles.loadInputRow}>
                  <TextInput
                    style={[styles.loadInput, { borderColor: `${accentColor}50` }]}
                    value={tmpLoad}
                    onChangeText={setTmpLoad}
                    keyboardType="decimal-pad"
                    autoFocus
                    selectTextOnFocus
                  />
                  <Text style={styles.kgLabel}>kg</Text>
                  <TouchableOpacity
                    onPress={handleSaveLoad}
                    style={[styles.smallBtn, { backgroundColor: accentColor }]}
                  >
                    <Feather name="check" size={14} color={C.bg} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => { setEditLoad(false); setTmpLoad(exercise.currentLoad.toString()); }}
                    style={styles.smallBtnGhost}
                  >
                    <Feather name="x" size={14} color={C.textSub} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => { setEditLoad(true); setTmpLoad(exercise.currentLoad.toString()); }}
                  style={[styles.editLoadBtn, { borderColor: `${accentColor}40` }]}
                >
                  <Feather name="edit-2" size={14} color={accentColor} />
                  <Text style={[styles.editLoadBtnText, { color: accentColor }]}>Editar</Text>
                </TouchableOpacity>
              )}
            </View>

            {exercise.notes ? (
              <View style={styles.notesBox}>
                <Feather name="file-text" size={13} color={C.textMuted} />
                <Text style={styles.notesText}>{exercise.notes}</Text>
              </View>
            ) : null}

            {exercise.videoUrl ? (
              <TouchableOpacity
                style={[styles.videoBtn, { borderColor: `${accentColor}30`, backgroundColor: `${accentColor}08` }]}
                onPress={handleVideoPress}
                activeOpacity={0.85}
              >
                <View style={[styles.videoIconWrap, { backgroundColor: accentColor }]}>
                  <Feather name="play" size={13} color={C.bg} />
                </View>
                <View style={styles.videoInfo}>
                  <Text style={[styles.videoBtnLabel, { color: accentColor }]}>Ver Tutorial</Text>
                  {videoId && (
                    <Text style={styles.videoId} numberOfLines={1}>
                      youtube.com · {videoId}
                    </Text>
                  )}
                </View>
                <Feather name="external-link" size={14} color={C.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
  },
  gradient: {
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  headerInfo: { flex: 1 },
  exerciseName: {
    fontSize: 16,
    fontWeight: "700",
    color: C.text,
  },
  muscleGroup: {
    fontSize: 12,
    color: C.textSub,
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: { padding: 6 },
  chevron: {},
  chevronUp: { transform: [{ rotate: "180deg" }] },
  quickStats: {
    flexDirection: "row",
    gap: 8,
  },
  statChip: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  statNum: {
    fontSize: 16,
    fontWeight: "800",
  },
  statLbl: {
    fontSize: 10,
    color: C.textMuted,
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  expandBody: { gap: 14, marginTop: 14 },
  divider: { height: 1, backgroundColor: C.border },
  loadEditRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  editLabel: { fontSize: 13, color: C.textSub, fontWeight: "600" },
  loadInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  loadInput: {
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 16,
    color: C.text,
    fontWeight: "700",
    width: 70,
    textAlign: "center",
  },
  kgLabel: { fontSize: 13, color: C.textSub, fontWeight: "600" },
  smallBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  smallBtnGhost: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: C.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  editLoadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  editLoadBtnText: { fontSize: 13, fontWeight: "600" },
  notesBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 12,
    alignItems: "flex-start",
  },
  notesText: {
    flex: 1,
    fontSize: 13,
    color: C.textSub,
    lineHeight: 19,
  },
  videoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  videoIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  videoInfo: { flex: 1 },
  videoBtnLabel: { fontSize: 14, fontWeight: "700" },
  videoId: { fontSize: 11, color: C.textMuted, marginTop: 1 },
});
