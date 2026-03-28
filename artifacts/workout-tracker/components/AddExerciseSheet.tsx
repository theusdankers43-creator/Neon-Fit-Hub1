import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { C } from "@/constants/colors";
import { WorkoutSplit, useWorkout } from "@/context/WorkoutContext";

const MUSCLE_GROUPS = [
  "Peito", "Costas", "Ombro", "Bíceps", "Tríceps",
  "Pernas", "Glúteos", "Abdômen", "Panturrilha", "Full Body",
];

interface Props {
  visible: boolean;
  split: WorkoutSplit;
  accentColor: string;
  onClose: () => void;
}

const blank = {
  name: "",
  muscleGroup: "Peito",
  currentLoad: "",
  targetLoad: "",
  reps: "12",
  sets: "4",
  restSeconds: "60",
  videoUrl: "",
  notes: "",
};

export default function AddExerciseSheet({ visible, split, accentColor, onClose }: Props) {
  const { addExercise } = useWorkout();
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof blank) => (v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert("Nome obrigatório", "Insira o nome do exercício.");
      return;
    }
    const currentLoad = parseFloat(form.currentLoad) || 0;
    const targetLoad = parseFloat(form.targetLoad) || currentLoad || 0;
    setSaving(true);
    try {
      await addExercise({
        split,
        name: form.name.trim(),
        muscleGroup: form.muscleGroup,
        currentLoad,
        targetLoad,
        reps: parseInt(form.reps) || 12,
        sets: parseInt(form.sets) || 4,
        restSeconds: parseInt(form.restSeconds) || 60,
        videoUrl: form.videoUrl.trim(),
        notes: form.notes.trim(),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setForm(blank);
      onClose();
    } catch {
      Alert.alert("Erro", "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.sheet}>
          <LinearGradient
            colors={["#1A1A2E", "#0F0F1A"]}
            style={styles.sheetInner}
          >
            <View style={styles.handle} />

            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Novo Exercício</Text>
                <Text style={styles.sheetSub}>Treino {split}</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Feather name="x" size={20} color={C.textSub} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 14, paddingBottom: 20 }}
            >
              <Field label="Nome do Exercício *" accent={accentColor}>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Supino Reto, Agachamento..."
                  placeholderTextColor={C.textMuted}
                  value={form.name}
                  onChangeText={set("name")}
                />
              </Field>

              <Field label="Grupo Muscular" accent={accentColor}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
                  {MUSCLE_GROUPS.map((g) => (
                    <TouchableOpacity
                      key={g}
                      onPress={() => set("muscleGroup")(g)}
                      style={[
                        styles.chip,
                        form.muscleGroup === g && {
                          backgroundColor: `${accentColor}20`,
                          borderColor: `${accentColor}60`,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          form.muscleGroup === g && { color: accentColor },
                        ]}
                      >
                        {g}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </Field>

              <View style={styles.row}>
                <Field label="Carga Atual (kg)" accent={accentColor} style={styles.flex}>
                  <TextInput
                    style={styles.input}
                    placeholder="80"
                    placeholderTextColor={C.textMuted}
                    value={form.currentLoad}
                    onChangeText={set("currentLoad")}
                    keyboardType="decimal-pad"
                  />
                </Field>
                <Field label="Meta (kg)" accent={accentColor} style={styles.flex}>
                  <TextInput
                    style={styles.input}
                    placeholder="100"
                    placeholderTextColor={C.textMuted}
                    value={form.targetLoad}
                    onChangeText={set("targetLoad")}
                    keyboardType="decimal-pad"
                  />
                </Field>
              </View>

              <View style={styles.row}>
                <Field label="Séries" accent={accentColor} style={styles.flex}>
                  <TextInput
                    style={styles.input}
                    value={form.sets}
                    onChangeText={set("sets")}
                    keyboardType="number-pad"
                  />
                </Field>
                <Field label="Reps" accent={accentColor} style={styles.flex}>
                  <TextInput
                    style={styles.input}
                    value={form.reps}
                    onChangeText={set("reps")}
                    keyboardType="number-pad"
                  />
                </Field>
                <Field label="Descanso (s)" accent={accentColor} style={styles.flex}>
                  <TextInput
                    style={styles.input}
                    value={form.restSeconds}
                    onChangeText={set("restSeconds")}
                    keyboardType="number-pad"
                  />
                </Field>
              </View>

              <Field label="Link YouTube (Opcional)" accent={accentColor}>
                <View style={styles.urlRow}>
                  <Feather name="youtube" size={16} color={C.textMuted} style={styles.urlIcon} />
                  <TextInput
                    style={[styles.input, styles.flex, { paddingLeft: 32 }]}
                    placeholder="https://youtube.com/watch?v=..."
                    placeholderTextColor={C.textMuted}
                    value={form.videoUrl}
                    onChangeText={set("videoUrl")}
                    keyboardType="url"
                    autoCapitalize="none"
                  />
                </View>
              </Field>

              <Field label="Observações" accent={accentColor}>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Técnica, variações, dicas..."
                  placeholderTextColor={C.textMuted}
                  value={form.notes}
                  onChangeText={set("notes")}
                  multiline
                />
              </Field>

              <TouchableOpacity
                onPress={handleSave}
                disabled={saving}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[accentColor, `${accentColor}AA`]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.saveBtn}
                >
                  <Feather name="check-circle" size={18} color={C.bg} />
                  <Text style={styles.saveBtnText}>
                    {saving ? "Salvando..." : "Salvar Exercício"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </LinearGradient>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Field({
  label,
  accent,
  children,
  style,
}: {
  label: string;
  accent: string;
  children: React.ReactNode;
  style?: object;
}) {
  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={[fieldStyles.label, { color: accent }]}>{label}</Text>
      {children}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8 },
});

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.7)" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: "hidden" },
  sheetInner: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, maxHeight: "90%" },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: C.borderLight,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: C.text },
  sheetSub: { fontSize: 13, color: C.textSub, marginTop: 2 },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  row: { flexDirection: "row", gap: 10 },
  flex: { flex: 1 },
  input: {
    backgroundColor: C.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 13 : 10,
    fontSize: 15,
    color: C.text,
  },
  textArea: { height: 80, textAlignVertical: "top", paddingTop: 12 },
  chips: { marginHorizontal: -2 },
  chip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginHorizontal: 3,
  },
  chipText: { fontSize: 13, color: C.textSub, fontWeight: "600" },
  urlRow: { position: "relative" },
  urlIcon: { position: "absolute", left: 10, top: "50%", marginTop: -8, zIndex: 1 },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 4,
  },
  saveBtnText: { fontSize: 16, fontWeight: "800", color: C.bg },
});
