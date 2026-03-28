import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type WorkoutSplit = "A" | "B" | "C" | "D" | "E";

export interface Exercise {
  id: string;
  split: WorkoutSplit;
  name: string;
  muscleGroup: string;
  currentLoad: number;
  targetLoad: number;
  reps: number;
  sets: number;
  restSeconds: number;
  videoUrl: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSession {
  id: string;
  split: WorkoutSplit;
  date: string;
  duration: number;
  exerciseIds: string[];
}

export interface ProgressPhoto {
  id: string;
  uri: string;
  date: string;
  caption: string;
  weight?: number;
}

interface WorkoutCtx {
  exercises: Exercise[];
  sessions: WorkoutSession[];
  photos: ProgressPhoto[];
  addExercise: (ex: Omit<Exercise, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateExercise: (id: string, patch: Partial<Exercise>) => Promise<void>;
  removeExercise: (id: string) => Promise<void>;
  addSession: (s: Omit<WorkoutSession, "id">) => Promise<void>;
  addPhoto: (p: Omit<ProgressPhoto, "id" | "date">) => Promise<void>;
  removePhoto: (id: string) => Promise<void>;
  isLoading: boolean;
  getExercisesBySplit: (split: WorkoutSplit) => Exercise[];
  totalWorkouts: number;
  totalExercises: number;
  weekWorkouts: number;
  avgProgress: number;
}

const Ctx = createContext<WorkoutCtx | null>(null);

const KEYS = {
  exercises: "@wt_exercises_v2",
  sessions: "@wt_sessions_v2",
  photos: "@wt_photos_v2",
};

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function getWeekStart() {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
}

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [ex, se, ph] = await Promise.all([
          AsyncStorage.getItem(KEYS.exercises),
          AsyncStorage.getItem(KEYS.sessions),
          AsyncStorage.getItem(KEYS.photos),
        ]);
        if (ex) setExercises(JSON.parse(ex));
        if (se) setSessions(JSON.parse(se));
        if (ph) setPhotos(JSON.parse(ph));
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  const save = async (key: string, data: unknown) => {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  };

  const addExercise = useCallback(
    async (ex: Omit<Exercise, "id" | "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      const newEx: Exercise = { ...ex, id: uid(), createdAt: now, updatedAt: now };
      const updated = [newEx, ...exercises];
      setExercises(updated);
      await save(KEYS.exercises, updated);
    },
    [exercises]
  );

  const updateExercise = useCallback(
    async (id: string, patch: Partial<Exercise>) => {
      const updated = exercises.map((e) =>
        e.id === id ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e
      );
      setExercises(updated);
      await save(KEYS.exercises, updated);
    },
    [exercises]
  );

  const removeExercise = useCallback(
    async (id: string) => {
      const updated = exercises.filter((e) => e.id !== id);
      setExercises(updated);
      await save(KEYS.exercises, updated);
    },
    [exercises]
  );

  const addSession = useCallback(
    async (s: Omit<WorkoutSession, "id">) => {
      const newS: WorkoutSession = { ...s, id: uid() };
      const updated = [newS, ...sessions];
      setSessions(updated);
      await save(KEYS.sessions, updated);
    },
    [sessions]
  );

  const addPhoto = useCallback(
    async (p: Omit<ProgressPhoto, "id" | "date">) => {
      const newP: ProgressPhoto = { ...p, id: uid(), date: new Date().toISOString() };
      const updated = [newP, ...photos];
      setPhotos(updated);
      await save(KEYS.photos, updated);
    },
    [photos]
  );

  const removePhoto = useCallback(
    async (id: string) => {
      const updated = photos.filter((p) => p.id !== id);
      setPhotos(updated);
      await save(KEYS.photos, updated);
    },
    [photos]
  );

  const getExercisesBySplit = useCallback(
    (split: WorkoutSplit) => exercises.filter((e) => e.split === split),
    [exercises]
  );

  const weekStart = getWeekStart();
  const weekWorkouts = sessions.filter(
    (s) => new Date(s.date) >= weekStart
  ).length;

  const avgProgress =
    exercises.length === 0
      ? 0
      : Math.round(
          (exercises.reduce((sum, e) => {
            const pct = e.targetLoad > 0 ? Math.min(e.currentLoad / e.targetLoad, 1) : 0;
            return sum + pct;
          }, 0) /
            exercises.length) *
            100
        );

  return (
    <Ctx.Provider
      value={{
        exercises,
        sessions,
        photos,
        addExercise,
        updateExercise,
        removeExercise,
        addSession,
        addPhoto,
        removePhoto,
        isLoading,
        getExercisesBySplit,
        totalWorkouts: sessions.length,
        totalExercises: exercises.length,
        weekWorkouts,
        avgProgress,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useWorkout() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWorkout must be inside WorkoutProvider");
  return ctx;
}
