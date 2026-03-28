import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ExerciseCard from "@/components/ExerciseCard";
import { Colors } from "@/constants/colors";
import { useWorkout } from "@/context/WorkoutContext";

const C = Colors.dark;

const initialForm = {
  name: "",
  weight: "",
  reps: "",
  sets: "",
  videoUrl: "",
  notes: "",
};

export default function ExercisesScreen() {
  const insets = useSafeAreaInsets();
  const { exercises, addExercise, removeExercise } = useWorkout();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert("Campo obrigatório", "Digite o nome do exercício.");
      return;
    }
    if (!form.weight || isNaN(parseFloat(form.weight))) {
      Alert.alert("Campo obrigatório", "Digite a carga em kg.");
      return;
    }
    if (!form.reps || isNaN(parseInt(form.reps))) {
      Alert.alert("Campo obrigatório", "Digite o número de repetições.");
      return;
    }

    setSaving(true);
    try {
      await addExercise({
        name: form.name.trim(),
        weight: parseFloat(form.weight),
        reps: parseInt(form.reps),
        sets: parseInt(form.sets) || 1,
        videoUrl: form.videoUrl.trim(),
        notes: form.notes.trim(),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setForm(initialForm);
      setShowForm(false);
    } catch {
      Alert.alert("Erro", "Não foi possível salvar o exercício.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: topPadding + 12,
            paddingBottom: bottomPadding + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.pageTitle}>Exercícios</Text>
            <Text style={styles.pageSubtitle}>
              {exercises.length} exercício{exercises.length !== 1 ? "s" : ""} registrado
              {exercises.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.addBtn, showForm && styles.addBtnActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowForm(!showForm);
            }}
            activeOpacity={0.8}
          >
            <Feather
              name={showForm ? "x" : "plus"}
              size={22}
              color={showForm ? C.text : C.background}
            />
          </TouchableOpacity>
        </View>

        {showForm && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Novo Exercício</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nome do Exercício *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Supino reto, Agachamento..."
                placeholderTextColor={C.textMuted}
                value={form.name}
                onChangeText={(t) => setForm({ ...form, name: t })}
                returnKeyType="next"
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.fieldGroup, styles.flex]}>
                <Text style={styles.fieldLabel}>Carga (kg) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="80"
                  placeholderTextColor={C.textMuted}
                  value={form.weight}
                  onChangeText={(t) => setForm({ ...form, weight: t })}
                  keyboardType="decimal-pad"
                  returnKeyType="next"
                />
              </View>
              <View style={[styles.fieldGroup, styles.flex]}>
                <Text style={styles.fieldLabel}>Repetições *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="12"
                  placeholderTextColor={C.textMuted}
                  value={form.reps}
                  onChangeText={(t) => setForm({ ...form, reps: t })}
                  keyboardType="number-pad"
                  returnKeyType="next"
                />
              </View>
              <View style={[styles.fieldGroup, styles.flex]}>
                <Text style={styles.fieldLabel}>Séries</Text>
                <TextInput
                  style={styles.input}
                  placeholder="4"
                  placeholderTextColor={C.textMuted}
                  value={form.sets}
                  onChangeText={(t) => setForm({ ...form, sets: t })}
                  keyboardType="number-pad"
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                <Feather name="youtube" size={13} color={C.textSecondary} /> Link do Vídeo (YouTube)
              </Text>
              <TextInput
                style={styles.input}
                placeholder="https://youtube.com/watch?v=..."
                placeholderTextColor={C.textMuted}
                value={form.videoUrl}
                onChangeText={(t) => setForm({ ...form, videoUrl: t })}
                keyboardType="url"
                autoCapitalize="none"
                returnKeyType="next"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Observações</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Técnica, variações, dicas..."
                placeholderTextColor={C.textMuted}
                value={form.notes}
                onChangeText={(t) => setForm({ ...form, notes: t })}
                multiline
                numberOfLines={3}
                returnKeyType="done"
              />
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setForm(initialForm);
                  setShowForm(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleSave}
                activeOpacity={0.8}
                disabled={saving}
              >
                <Feather name="check" size={16} color={C.background} />
                <Text style={styles.saveText}>
                  {saving ? "Salvando..." : "Salvar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {exercises.length === 0 && !showForm ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Feather name="zap" size={40} color={C.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Sem exercícios</Text>
            <Text style={styles.emptyText}>
              Toque no + para registrar seu primeiro exercício
            </Text>
          </View>
        ) : (
          exercises.map((ex) => (
            <ExerciseCard key={ex.id} exercise={ex} onDelete={removeExercise} />
          ))
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  content: {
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
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.accent,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnActive: {
    backgroundColor: C.surfaceElevated,
    borderWidth: 1,
    borderColor: C.border,
  },
  formCard: {
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.border,
    gap: 14,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: C.text,
    marginBottom: 4,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: C.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: C.surfaceElevated,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  formActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: C.surfaceElevated,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: C.textSecondary,
  },
  saveBtn: {
    flex: 2,
    flexDirection: "row",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: C.accent,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveText: {
    fontSize: 15,
    fontWeight: "700",
    color: C.background,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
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
});
