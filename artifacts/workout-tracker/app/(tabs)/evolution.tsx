import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { C } from "@/constants/colors";
import { ProgressPhoto, useWorkout } from "@/context/WorkoutContext";

const W = Dimensions.get("window").width;
const GAP = 4;
const COLS = 3;
const PHOTO_SIZE = (W - 40 - GAP * (COLS - 1)) / COLS;

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
  });
}

export default function EvolutionScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { photos, addPhoto, removePhoto } = useWorkout();
  const [selected, setSelected] = useState<ProgressPhoto | null>(null);
  const [caption, setCaption] = useState("");
  const [showCaption, setShowCaption] = useState(false);
  const [pendingUri, setPendingUri] = useState<string | null>(null);

  const requestPerm = async (type: "camera" | "library") => {
    if (Platform.OS === "web") return true;
    const { status } =
      type === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === "granted";
  };

  const pick = async (source: "camera" | "library") => {
    if (!(await requestPerm(source))) {
      Alert.alert("Permissão negada", "Acesse as configurações do app para liberar.");
      return;
    }
    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [3, 4], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.85,
          });
    if (!result.canceled && result.assets[0]) {
      setPendingUri(result.assets[0].uri);
      setCaption("");
      setShowCaption(true);
    }
  };

  const handleSavePhoto = async () => {
    if (!pendingUri) return;
    await addPhoto({ uri: pendingUri, caption });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowCaption(false);
    setPendingUri(null);
  };

  const handleDelete = (photo: ProgressPhoto) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Remover Foto", "Remover esta foto do progresso?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Remover", style: "destructive", onPress: () => { removePhoto(photo.id); setSelected(null); } },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: topPad + 8 }]}>
      <View style={styles.pageHeader}>
        <View>
          <Text style={styles.pageEye}>CENTRAL DE MÍDIA</Text>
          <Text style={styles.pageTitle}>Evolução</Text>
          <Text style={styles.pageSub}>{photos.length} fotos registradas</Text>
        </View>
        <View style={styles.headerBtns}>
          <TouchableOpacity
            style={[styles.hBtn, { borderColor: `${C.neon}30` }]}
            onPress={() => Platform.OS === "web"
              ? Alert.alert("Câmera", "Use o app no celular para tirar fotos.")
              : pick("camera")
            }
            activeOpacity={0.8}
          >
            <Feather name="camera" size={18} color={C.neon} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => pick("library")}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[C.green, `${C.green}AA`]}
              style={styles.uploadBtn}
            >
              <Feather name="upload" size={18} color={C.bg} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {photos.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyRing}>
            <Feather name="camera" size={44} color={C.green} />
          </View>
          <Text style={styles.emptyTitle}>Nenhuma foto ainda</Text>
          <Text style={styles.emptyText}>
            Registre sua transformação e acompanhe sua evolução ao longo do tempo
          </Text>
          <View style={styles.emptyBtns}>
            <TouchableOpacity
              style={[styles.emptyBtn, { borderColor: `${C.neon}40` }]}
              onPress={() => Platform.OS !== "web" && pick("camera")}
            >
              <LinearGradient colors={[`${C.neon}15`, `${C.neon}05`]} style={styles.emptyBtnInner}>
                <Feather name="camera" size={18} color={C.neon} />
                <Text style={[styles.emptyBtnText, { color: C.neon }]}>Câmera</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.emptyBtn, { borderColor: `${C.green}40` }]}
              onPress={() => pick("library")}
            >
              <LinearGradient colors={[`${C.green}15`, `${C.green}05`]} style={styles.emptyBtnInner}>
                <Feather name="image" size={18} color={C.green} />
                <Text style={[styles.emptyBtnText, { color: C.green }]}>Galeria</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(p) => p.id}
          numColumns={COLS}
          columnWrapperStyle={{ gap: GAP, marginBottom: GAP }}
          contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 120 : 110 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.photoCell}
              onPress={() => setSelected(item)}
              onLongPress={() => handleDelete(item)}
              activeOpacity={0.9}
            >
              <Image source={{ uri: item.uri }} style={styles.photo} resizeMode="cover" />
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.7)"]}
                style={styles.photoOverlay}
              >
                <Text style={styles.photoDate}>{fmtDate(item.date)}</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        />
      )}

      <Modal
        visible={!!selected}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalBg}>
          <TouchableOpacity style={styles.modalClose} onPress={() => setSelected(null)}>
            <Feather name="x" size={22} color={C.text} />
          </TouchableOpacity>
          {selected && (
            <>
              <Image source={{ uri: selected.uri }} style={styles.modalImg} resizeMode="contain" />
              <View style={styles.modalFooter}>
                <View>
                  <Text style={styles.modalDate}>{fmtDate(selected.date)}</Text>
                  {selected.caption ? (
                    <Text style={styles.modalCaption}>{selected.caption}</Text>
                  ) : null}
                </View>
                <TouchableOpacity onPress={() => handleDelete(selected)} style={styles.deleteBtn}>
                  <Feather name="trash-2" size={20} color={C.red} />
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </Modal>

      <Modal
        visible={showCaption}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCaption(false)}
      >
        <View style={styles.captionOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setShowCaption(false)}
            activeOpacity={1}
          />
          <View style={styles.captionSheet}>
            <LinearGradient colors={["#1A1A2E", "#0F0F1A"]} style={styles.captionSheetInner}>
              <View style={styles.captionHandle} />
              {pendingUri && (
                <Image
                  source={{ uri: pendingUri }}
                  style={styles.captionPreview}
                  resizeMode="cover"
                />
              )}
              <Text style={styles.captionLabel}>Legenda (opcional)</Text>
              <TextInput
                style={styles.captionInput}
                placeholder="Ex: Dia 30, -3kg..."
                placeholderTextColor={C.textMuted}
                value={caption}
                onChangeText={setCaption}
                autoFocus
              />
              <TouchableOpacity onPress={handleSavePhoto} activeOpacity={0.85}>
                <LinearGradient
                  colors={[C.green, `${C.green}AA`]}
                  style={styles.captionSaveBtn}
                >
                  <Feather name="check" size={18} color={C.bg} />
                  <Text style={styles.captionSaveBtnText}>Salvar Foto</Text>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 20 },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  pageEye: { fontSize: 10, fontWeight: "800", color: C.textMuted, letterSpacing: 2, marginBottom: 4 },
  pageTitle: { fontSize: 28, fontWeight: "900", color: C.text },
  pageSub: { fontSize: 13, color: C.textSub, marginTop: 4 },
  headerBtns: { flexDirection: "row", gap: 10, alignItems: "center" },
  hBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: `${C.neon}08`,
    justifyContent: "center",
    alignItems: "center",
  },
  uploadBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingBottom: 80 },
  emptyRing: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: `${C.green}12`,
    borderWidth: 2,
    borderColor: `${C.green}30`,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: C.text },
  emptyText: { fontSize: 14, color: C.textSub, textAlign: "center", paddingHorizontal: 30, lineHeight: 21 },
  emptyBtns: { flexDirection: "row", gap: 12, marginTop: 4 },
  emptyBtn: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  emptyBtnInner: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 13 },
  emptyBtnText: { fontSize: 14, fontWeight: "700" },
  photoCell: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE * 1.1,
    borderRadius: 12,
    overflow: "hidden",
  },
  photo: { width: "100%", height: "100%" },
  photoOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  photoDate: { fontSize: 9, color: "#fff", fontWeight: "700", textAlign: "center" },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalClose: {
    position: "absolute",
    top: 55,
    right: 20,
    zIndex: 10,
    padding: 10,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
  },
  modalImg: { width: W, height: W * 1.33 },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 14,
    width: "100%",
  },
  modalDate: { fontSize: 16, fontWeight: "700", color: C.text },
  modalCaption: { fontSize: 13, color: C.textSub, marginTop: 3 },
  deleteBtn: { padding: 8 },
  captionOverlay: { flex: 1, justifyContent: "flex-end" },
  captionSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: "hidden" },
  captionSheetInner: { padding: 20, gap: 14 },
  captionHandle: {
    width: 40, height: 4, backgroundColor: C.borderLight, borderRadius: 2, alignSelf: "center",
  },
  captionPreview: { width: "100%", height: 180, borderRadius: 14, marginBottom: 4 },
  captionLabel: { fontSize: 12, fontWeight: "700", color: C.textSub, letterSpacing: 0.5 },
  captionInput: {
    backgroundColor: C.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: C.text,
  },
  captionSaveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 15,
  },
  captionSaveBtnText: { fontSize: 16, fontWeight: "800", color: C.bg },
});
