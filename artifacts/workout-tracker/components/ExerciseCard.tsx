import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

import LoadProgressBar from "@/components/LoadProgressBar";
import { C } from "@/constants/colors";
import { Exercise, useWorkout } from "@/context/WorkoutContext";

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

const SCREEN_W = Dimensions.get("window").width;
const PLAYER_W = SCREEN_W - 40 - 32;
const PLAYER_H = Math.round(PLAYER_W * (9 / 16));

export default function ExerciseCard({ exercise, accentColor = C.neon }: Props) {
  const { updateExercise, removeExercise } = useWorkout();
  const [expanded, setExpanded] = useState(false);
  const [editLoad, setEditLoad] = useState(false);
  const [tmpLoad, setTmpLoad] = useState(exercise.currentLoad.toString());
  const [videoUrl, setVideoUrl] = useState(exercise.videoUrl || "");
  const videoInputRef = useRef<TextInput>(null);

  const videoId = extractYouTubeId(videoUrl);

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

  const handleVideoUrlBlur = async () => {
    if (videoUrl !== exercise.videoUrl) {
      await updateExercise(exercise.id, { videoUrl });
    }
  };

  const embedHtml = videoId
    ? `<!DOCTYPE html><html><head>
        <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
        <style>
          *{margin:0;padding:0;box-sizing:border-box;background:#000;}
          body{background:#000;overflow:hidden;}
          .wrap{position:relative;width:100%;padding-top:56.25%;}
          iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0;}
        </style>
      </head><body>
        <div class="wrap">
          <iframe src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1&playsinline=1&controls=1&showinfo=0"
            allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture"
            allowfullscreen></iframe>
        </div>
      </body></html>`
    : null;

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

            <View style={styles.divider} />

            <View style={[styles.videoSection, { borderColor: `${accentColor}20` }]}>
              <LinearGradient
                colors={[`${accentColor}10`, `${accentColor}04`]}
                style={styles.videoSectionInner}
              >
                <View style={styles.videoLabelRow}>
                  <View style={[styles.videoIconBadge, { backgroundColor: `${accentColor}20` }]}>
                    <Feather name="youtube" size={15} color={accentColor} />
                  </View>
                  <Text style={[styles.videoLabel, { color: accentColor }]}>
                    Colar Link do YouTube
                  </Text>
                </View>

                <View style={[styles.videoInputWrap, { borderColor: `${accentColor}35`, backgroundColor: C.surface }]}>
                  <Feather name="link" size={14} color={C.textMuted} style={styles.videoInputIcon} />
                  <TextInput
                    ref={videoInputRef}
                    style={styles.videoInput}
                    value={videoUrl}
                    onChangeText={setVideoUrl}
                    onBlur={handleVideoUrlBlur}
                    placeholder="https://www.youtube.com/watch?v=..."
                    placeholderTextColor={C.textMuted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="url"
                    returnKeyType="done"
                    onSubmitEditing={handleVideoUrlBlur}
                  />
                  {videoUrl.length > 0 && (
                    <TouchableOpacity
                      onPress={() => { setVideoUrl(""); updateExercise(exercise.id, { videoUrl: "" }); }}
                      style={styles.videoClearBtn}
                    >
                      <Feather name="x-circle" size={14} color={C.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>

                {embedHtml && Platform.OS !== "web" ? (
                  <View style={[styles.playerWrap, { height: PLAYER_H }]}>
                    <WebView
                      source={{ html: embedHtml }}
                      style={styles.player}
                      allowsFullscreenVideo
                      mediaPlaybackRequiresUserAction={false}
                      javaScriptEnabled
                      scrollEnabled={false}
                      bounces={false}
                      showsHorizontalScrollIndicator={false}
                      showsVerticalScrollIndicator={false}
                      originWhitelist={["*"]}
                    />
                  </View>
                ) : embedHtml && Platform.OS === "web" ? (
                  <View style={[styles.playerWrap, { height: PLAYER_H }]}>
                    <Text style={styles.webPlayerHint}>
                      Player disponível no app móvel. Vídeo ID: {videoId}
                    </Text>
                  </View>
                ) : videoUrl.length > 0 && !videoId ? (
                  <View style={styles.invalidUrl}>
                    <Feather name="alert-circle" size={13} color={C.orange} />
                    <Text style={styles.invalidUrlText}>Link inválido — cole um URL do YouTube</Text>
                  </View>
                ) : null}
              </LinearGradient>
            </View>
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
  gradient: { padding: 16 },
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
  exerciseName: { fontSize: 16, fontWeight: "700", color: C.text },
  muscleGroup: {
    fontSize: 12,
    color: C.textSub,
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconBtn: { padding: 6 },
  chevron: {},
  chevronUp: { transform: [{ rotate: "180deg" }] },
  quickStats: { flexDirection: "row", gap: 8 },
  statChip: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  statNum: { fontSize: 16, fontWeight: "800" },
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
  loadInputRow: { flexDirection: "row", alignItems: "center", gap: 6 },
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
  notesText: { flex: 1, fontSize: 13, color: C.textSub, lineHeight: 19 },

  videoSection: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  videoSectionInner: {
    padding: 14,
    gap: 12,
  },
  videoLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  videoIconBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  videoLabel: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  videoInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  videoInputIcon: { flexShrink: 0 },
  videoInput: {
    flex: 1,
    fontSize: 13,
    color: C.text,
    fontWeight: "500",
  },
  videoClearBtn: { padding: 2 },
  playerWrap: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  player: {
    flex: 1,
    backgroundColor: "#000",
  },
  webPlayerHint: {
    color: C.textMuted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 20,
  },
  invalidUrl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 4,
  },
  invalidUrlText: {
    fontSize: 12,
    color: C.orange,
    fontWeight: "500",
  },
});
