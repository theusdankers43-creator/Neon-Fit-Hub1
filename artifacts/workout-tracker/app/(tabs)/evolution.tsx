import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import { ProgressPhoto, useWorkout } from "@/context/WorkoutContext";

const C = Colors.dark;
const SCREEN_WIDTH = Dimensions.get("window").width;
const PHOTO_SIZE = (SCREEN_WIDTH - 40 - 12) / 3;

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
  });
}

export default function EvolutionScreen() {
  const insets = useSafeAreaInsets();
  const { progressPhotos, addProgressPhoto, removeProgressPhoto } = useWorkout();
  const [selectedPhoto, setSelectedPhoto] = useState<ProgressPhoto | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const requestPermissions = async (type: "camera" | "library") => {
    if (type === "camera") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      return status === "granted";
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return status === "granted";
    }
  };

  const pickFromLibrary = async () => {
    if (Platform.OS !== "web") {
      const granted = await requestPermissions("library");
      if (!granted) {
        Alert.alert(
          "Permissão necessária",
          "Precisamos acessar sua galeria para fazer upload de fotos."
        );
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await addProgressPhoto({ uri: result.assets[0].uri });
    }
  };

  const takePhoto = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Câmera indisponível", "Use o app no celular para tirar fotos.");
      return;
    }

    const granted = await requestPermissions("camera");
    if (!granted) {
      Alert.alert(
        "Permissão necessária",
        "Precisamos acessar sua câmera para tirar fotos."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await addProgressPhoto({ uri: result.assets[0].uri });
    }
  };

  const handleLongPress = (photo: ProgressPhoto) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Alert.alert("Remover foto", "Deseja remover esta foto do progresso?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () => removeProgressPhoto(photo.id),
      },
    ]);
  };

  const renderPhoto = ({ item }: { item: ProgressPhoto }) => (
    <TouchableOpacity
      style={styles.photoCell}
      onPress={() => setSelectedPhoto(item)}
      onLongPress={() => handleLongPress(item)}
      activeOpacity={0.85}
    >
      <Image source={{ uri: item.uri }} style={styles.photo} resizeMode="cover" />
      <View style={styles.photoOverlay}>
        <Text style={styles.photoDate}>{formatDate(item.date)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: topPadding + 12 }]}>
      <View style={styles.pageHeader}>
        <View>
          <Text style={styles.pageTitle}>Evolução</Text>
          <Text style={styles.pageSubtitle}>
            {progressPhotos.length} foto{progressPhotos.length !== 1 ? "s" : ""} do progresso
          </Text>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={takePhoto}
            activeOpacity={0.8}
          >
            <Feather name="camera" size={20} color={C.accent} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnPrimary]}
            onPress={pickFromLibrary}
            activeOpacity={0.8}
          >
            <Feather name="upload" size={20} color={C.background} />
          </TouchableOpacity>
        </View>
      </View>

      {progressPhotos.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Feather name="camera" size={40} color={C.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>Sem fotos ainda</Text>
          <Text style={styles.emptyText}>
            Registre sua evolução tirando fotos ou fazendo upload da galeria
          </Text>
          <View style={styles.emptyActions}>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={takePhoto}
              activeOpacity={0.8}
            >
              <Feather name="camera" size={16} color={C.accent} />
              <Text style={styles.emptyBtnText}>Câmera</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.emptyBtn, styles.emptyBtnPrimary]}
              onPress={pickFromLibrary}
              activeOpacity={0.8}
            >
              <Feather name="upload" size={16} color={C.background} />
              <Text style={[styles.emptyBtnText, { color: C.background }]}>Upload</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <FlatList
          data={progressPhotos}
          renderItem={renderPhoto}
          keyExtractor={(item) => item.id}
          numColumns={3}
          columnWrapperStyle={styles.photoRow}
          contentContainerStyle={[
            styles.photoGrid,
            { paddingBottom: bottomPadding + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={!!selectedPhoto}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setSelectedPhoto(null)}
          >
            <Feather name="x" size={24} color={C.text} />
          </TouchableOpacity>
          {selectedPhoto && (
            <>
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.modalImage}
                resizeMode="contain"
              />
              <View style={styles.modalInfo}>
                <Text style={styles.modalDate}>{formatDate(selectedPhoto.date)}</Text>
                <TouchableOpacity
                  onPress={() => {
                    setSelectedPhoto(null);
                    setTimeout(() => handleLongPress(selectedPhoto), 300);
                  }}
                >
                  <Feather name="trash-2" size={20} color={C.error} />
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
    paddingHorizontal: 20,
  },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: C.text,
  },
  pageSubtitle: {
    fontSize: 13,
    color: C.textMuted,
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.surfaceElevated,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: `${C.accent}30`,
  },
  actionBtnPrimary: {
    backgroundColor: C.accent,
    borderColor: C.accent,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingBottom: 80,
  },
  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 24,
    backgroundColor: C.surfaceElevated,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: C.text,
  },
  emptyText: {
    fontSize: 14,
    color: C.textSecondary,
    textAlign: "center",
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  emptyActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: C.surfaceElevated,
    borderWidth: 1,
    borderColor: `${C.accent}30`,
  },
  emptyBtnPrimary: {
    backgroundColor: C.accent,
    borderColor: C.accent,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: C.accent,
  },
  photoGrid: {
    gap: 4,
  },
  photoRow: {
    gap: 4,
    marginBottom: 4,
  },
  photoCell: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  photoOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.55)",
    padding: 4,
    alignItems: "center",
  },
  photoDate: {
    fontSize: 9,
    color: "#fff",
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.93)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalClose: {
    position: "absolute",
    top: 60,
    right: 20,
    zIndex: 10,
    padding: 8,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 20,
  },
  modalImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.33,
  },
  modalInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: SCREEN_WIDTH,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  modalDate: {
    fontSize: 16,
    color: C.text,
    fontWeight: "600",
  },
});
