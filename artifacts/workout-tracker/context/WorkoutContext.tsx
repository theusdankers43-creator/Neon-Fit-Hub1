import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface Exercise {
  id: string;
  name: string;
  weight: number;
  reps: number;
  sets: number;
  videoUrl: string;
  date: string;
  notes?: string;
}

export interface ProgressPhoto {
  id: string;
  uri: string;
  date: string;
  caption?: string;
}

interface WorkoutContextType {
  exercises: Exercise[];
  progressPhotos: ProgressPhoto[];
  addExercise: (ex: Omit<Exercise, "id" | "date">) => Promise<void>;
  removeExercise: (id: string) => Promise<void>;
  addProgressPhoto: (photo: Omit<ProgressPhoto, "id" | "date">) => Promise<void>;
  removeProgressPhoto: (id: string) => Promise<void>;
  isLoading: boolean;
  totalWorkouts: number;
  totalExercises: number;
  lastWorkoutDate: string | null;
}

const WorkoutContext = createContext<WorkoutContextType | null>(null);

const EXERCISES_KEY = "@workout_tracker_exercises";
const PHOTOS_KEY = "@workout_tracker_photos";

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [progressPhotos, setProgressPhotos] = useState<ProgressPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [exercisesJson, photosJson] = await Promise.all([
        AsyncStorage.getItem(EXERCISES_KEY),
        AsyncStorage.getItem(PHOTOS_KEY),
      ]);
      if (exercisesJson) setExercises(JSON.parse(exercisesJson));
      if (photosJson) setProgressPhotos(JSON.parse(photosJson));
    } catch (e) {
      console.error("Error loading data:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveExercises = async (data: Exercise[]) => {
    await AsyncStorage.setItem(EXERCISES_KEY, JSON.stringify(data));
  };

  const savePhotos = async (data: ProgressPhoto[]) => {
    await AsyncStorage.setItem(PHOTOS_KEY, JSON.stringify(data));
  };

  const addExercise = useCallback(
    async (ex: Omit<Exercise, "id" | "date">) => {
      const newEx: Exercise = {
        ...ex,
        id: generateId(),
        date: new Date().toISOString(),
      };
      const updated = [newEx, ...exercises];
      setExercises(updated);
      await saveExercises(updated);
    },
    [exercises]
  );

  const removeExercise = useCallback(
    async (id: string) => {
      const updated = exercises.filter((e) => e.id !== id);
      setExercises(updated);
      await saveExercises(updated);
    },
    [exercises]
  );

  const addProgressPhoto = useCallback(
    async (photo: Omit<ProgressPhoto, "id" | "date">) => {
      const newPhoto: ProgressPhoto = {
        ...photo,
        id: generateId(),
        date: new Date().toISOString(),
      };
      const updated = [newPhoto, ...progressPhotos];
      setProgressPhotos(updated);
      await savePhotos(updated);
    },
    [progressPhotos]
  );

  const removeProgressPhoto = useCallback(
    async (id: string) => {
      const updated = progressPhotos.filter((p) => p.id !== id);
      setProgressPhotos(updated);
      await savePhotos(updated);
    },
    [progressPhotos]
  );

  const uniqueDates = new Set(
    exercises.map((e) => e.date.substring(0, 10))
  );

  const lastWorkoutDate =
    exercises.length > 0
      ? exercises.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )[0].date
      : null;

  return (
    <WorkoutContext.Provider
      value={{
        exercises,
        progressPhotos,
        addExercise,
        removeExercise,
        addProgressPhoto,
        removeProgressPhoto,
        isLoading,
        totalWorkouts: uniqueDates.size,
        totalExercises: exercises.length,
        lastWorkoutDate,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error("useWorkout must be used within WorkoutProvider");
  return ctx;
}
