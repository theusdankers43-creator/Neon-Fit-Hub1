import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Linking,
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

type VideoProvider = "youtube" | "tiktok" | "instagram" | "generic" | null;

interface VideoInfo {
  provider: VideoProvider;
  youtubeId: string | null;
  color: string;
  label: string;
  icon: keyof typeof Feather.glyphMap;
}

function detectVideo(url: string): VideoInfo {
  if (!url.trim()) return { provider: null, youtubeId: null, color: C.textMuted, label: "Vídeo", icon: "film" };

  const lower = url.toLowerCase();

  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    const m = url.match(
      /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i
    );
    return {
      provider: "youtube",
      youtubeId: m ? m[1] : null,
      color: "#FF0033",
      label: "YouTube",
      icon: "play-circle",
    };
  }

  if (lower.includes("tiktok.com")) {
    return {
      provider: "tiktok",
      youtubeId: null,
      color: "#69C9D0",
      label: "TikTok",
      icon: "music",
    };
  }

  if (lower.includes("instagram.com")) {
    return {
      provider: "instagram",
      youtubeId: null,
      color: "#E1306C",
      label: "Instagram",
      icon: "camera",
    };
  }

  const isUrl = lower.startsWith("http://") || lower.startsWith("https://");
  return {
    provider: isUrl ? "generic" : null,
    youtubeId: null,
    color: isUrl ? C.neon : C.textMuted,
    label: "Link",
    icon: "film",
  };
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

  const info = detectVideo(videoUrl);
  const hasValidLink = info.provider !== null;

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Remover Exercício", `Remover "${exercise.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Remover", style: "destructive", onPress: () => removeExercise(exercise.id) },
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

  const handleOpenExternal = async () => {
    if (!videoUrl) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await Linking.openURL(videoUrl);
    } catch {
      Alert.alert("Erro", "Não foi possível abrir o link. Verifique se está correto.");
    }
  };

  const embedHtml =
    info.provider === "youtube" && info.youtubeId
      ? `<!DOCTYPE html><html><head>
          <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
          <style>
            *{margin:0;padding:0;box-sizing:border-box;}
            html,body{background:#000;overflow:hidden;width:100%;height:100%;}
            .wrap{position:relative;width:100%;padding-top:56.25%;}
            iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0;}
          </style>
        </head><body>
          <div class="wrap">
            <iframe
              src="https://www.youtube-nocookie.com/embed/${info.youtubeId}?autoplay=0&rel=0&modestbranding=1&playsinline=1&controls=1&showinfo=0"
              allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture"
              allowfullscreen></iframe>
          </div>
        </body></html>`
      : null;

  const iconColor = hasValidLink ? info.color : C.textMuted;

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
              {hasValidLink && (
                <View style={[styles.mediaIndicator, { backgroundColor: `${info.color}18`, borderColor: `${info.color}40` }]}>
                  <Feather name={info.icon} size={11} color={info.color} />
                  <Text style={[styles.mediaIndicatorText, { color: info.color }]}>{info.label}</Text>
                </View>
              )}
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

            {/* Universal Video Section */}
            <View style={[styles.videoSection, { borderColor: hasValidLink ? `${info.color}30` : `${accentColor}18` }]}>
              <LinearGradient
                colors={hasValidLink ? [`${info.color}12`, `${info.color}04`] : [`${accentColor}08`, `${accentColor}02`]}
                style={styles.videoSectionInner}
              >
                <View style={styles.videoLabelRow}>
                  <View style={[styles.videoIconBadge, { backgroundColor: `${iconColor}22` }]}>
                    <Feather name={hasValidLink ? info.icon : "film"} size={16} color={iconColor} />
                  </View>
                  <View style={styles.videoLabelBlock}>
                    <Text style={[styles.videoLabel, { color: iconColor }]}>
                      {hasValidLink ? `Vídeo · ${info.label}` : "Link de Referência"}
                    </Text>
                    <Text style={styles.videoSubLabel}>
                      YouTube · TikTok · Instagram Reels
                    </Text>
                  </View>
                </View>

                <View style={[styles.videoInputWrap, { borderColor: hasValidLink ? `${info.color}40` : `${accentColor}30`, backgroundColor: C.surface }]}>
                  <Feather name="link-2" size={13} color={hasValidLink ? info.color : C.textMuted} style={styles.videoInputIcon} />
                  <TextInput
                    ref={videoInputRef}
                    style={styles.videoInput}
                    value={videoUrl}
                    onChangeText={setVideoUrl}
                    onBlur={handleVideoUrlBlur}
                    placeholder="Cole o link: YouTube, TikTok, Reels..."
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

                {/* YouTube: embedded player */}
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
                ) : null}

                {/* YouTube web fallback */}
                {embedHtml && Platform.OS === "web" ? (
                  <TouchableOpacity
                    style={[styles.openExternalBtn, { borderColor: `${info.color}40`, backgroundColor: `${info.color}12` }]}
                    onPress={handleOpenExternal}
                    activeOpacity={0.85}
                  >
                    <Feather name={info.icon} size={16} color={info.color} />
                    <Text style={[styles.openExternalText, { color: info.color }]}>Abrir no YouTube</Text>
                    <Feather name="external-link" size={13} color={info.color} />
                  </TouchableOpacity>
                ) : null}

                {/* TikTok / Instagram / Generic: open externally */}
                {(info.provider === "tiktok" || info.provider === "instagram" || info.provider === "generic") && (
                  <TouchableOpacity
                    style={[styles.openExternalBtn, { borderColor: `${info.color}40`, backgroundColor: `${info.color}12` }]}
                    onPress={handleOpenExternal}
                    activeOpacity={0.85}
                  >
                    <Feather name={info.icon} size={16} color={info.color} />
                    <Text style={[styles.openExternalText, { color: info.color }]}>
                      Ver Execução no {info.label}
                    </Text>
                    <Feather name="external-link" size={13} color={info.color} />
                  </TouchableOpacity>
                )}

                {/* Invalid URL warning */}
                {videoUrl.length > 5 && !hasValidLink && (
                  <View style={styles.invalidUrl}>
                    <Feather name="alert-circle" size={13} color={C.orange} />
                    <Text style={styles.invalidUrlText}>Cole um link válido (http://...)</Text>
                  </View>
                )}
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
    gap: 10,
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
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  mediaIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  mediaIndicatorText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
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
    gap: 10,
  },
  videoIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  videoLabelBlock: { flex: 1 },
  videoLabel: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  videoSubLabel: {
    fontSize: 10,
    color: C.textMuted,
    marginTop: 2,
    letterSpacing: 0.2,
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
  openExternalBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  openExternalText: {
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
    textAlign: "center",
  },
  invalidUrl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 2,
  },
  invalidUrlText: {
    fontSize: 12,
    color: C.orange,
    fontWeight: "500",
  },
});
