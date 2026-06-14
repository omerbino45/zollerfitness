import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Modal,
  Pressable,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { createSession, updateSession, updateWorkout } from '../../lib/workouts';
import { useUserStore } from '../../store/userStore';
import { useWorkoutStore } from '../../store/workoutStore';
import { Button } from '../../components/Button';
import type { ExerciseLog, SetLog, WorkoutSession } from '../../types';
import type { TraineeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<TraineeStackParamList, 'ActiveWorkout'>;

export function ActiveWorkoutScreen({ route, navigation }: Props) {
  const { workout } = route.params;
  const insets = useSafeAreaInsets();
  const user = useUserStore((s) => s.currentUser);
  const { activeSession, setActiveSession, updateActiveSession } = useWorkoutStore();

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [sessionId] = useState(() => uuid());

  // Initialize session on mount
  useEffect(() => {
    if (activeSession?.workoutId === workout.id) return;

    const exercises: ExerciseLog[] = workout.exercises
      .sort((a, b) => a.order - b.order)
      .map((ex) => ({
        plannedExerciseId: ex.id,
        exerciseName: ex.exerciseName,
        order: ex.order,
        sets: ex.sets.map((s) => ({
          setNumber: s.setNumber,
          targetReps: s.targetReps,
          weightKg: s.targetWeightKg,
          completed: false,
        })),
        completed: false,
      }));

    const session: WorkoutSession = {
      id: sessionId,
      workoutId: workout.id,
      traineeId: user!.id,
      exercises,
      startedAt: new Date().toISOString(),
      status: 'active',
    };

    setActiveSession(session);
    createSession(session).catch(console.error);
    updateWorkout(workout.id, { status: 'active' }).catch(console.error);
  }, []);

  const session = activeSession;
  if (!session) return null;

  const exercises = [...session.exercises].sort((a, b) => a.order - b.order);
  const currentExercise = exercises[currentExerciseIndex];
  const allExercisesDone = exercises.every((e) => e.completed);

  function updateWeight(exerciseIdx: number, setIdx: number, value: string) {
    const num = parseFloat(value);
    if (isNaN(num) && value !== '') return;
    updateActiveSession((s) => {
      const exs = s.exercises.map((ex, ei) => {
        if (ei !== exerciseIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((set, si) =>
            si === setIdx ? { ...set, weightKg: isNaN(num) ? 0 : num } : set
          ),
        };
      });
      return { ...s, exercises: exs };
    });
  }

  function adjustWeight(exerciseIdx: number, setIdx: number, delta: number) {
    updateActiveSession((s) => {
      const exs = s.exercises.map((ex, ei) => {
        if (ei !== exerciseIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((set, si) =>
            si === setIdx
              ? { ...set, weightKg: Math.max(0, parseFloat((set.weightKg + delta).toFixed(1))) }
              : set
          ),
        };
      });
      return { ...s, exercises: exs };
    });
  }

  function markSetDone(exerciseIdx: number, setIdx: number) {
    updateActiveSession((s) => {
      const exs = s.exercises.map((ex, ei) => {
        if (ei !== exerciseIdx) return ex;
        const sets = ex.sets.map((set, si) =>
          si === setIdx
            ? { ...set, completed: true, completedAt: new Date().toISOString() }
            : set
        );
        const allSets = sets.every((set) => set.completed);
        return { ...ex, sets, completed: allSets };
      });
      return { ...s, exercises: exs };
    });

    // If all sets done for this exercise, show difficulty rating
    const updatedEx = session!.exercises[exerciseIdx];
    const allSetsDone = updatedEx.sets.every((set, si) => si === setIdx || set.completed);
    if (allSetsDone) {
      setTimeout(() => setShowDifficultyModal(true), 300);
    }
  }

  function setDifficulty(rating: number) {
    updateActiveSession((s) => {
      const exs = s.exercises.map((ex, ei) =>
        ei === currentExerciseIndex ? { ...ex, difficultyRating: rating } : ex
      );
      return { ...s, exercises: exs };
    });
    setShowDifficultyModal(false);

    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex((i) => i + 1);
    } else {
      setTimeout(() => setShowFeedbackModal(true), 300);
    }
  }

  async function finishWorkout() {
    const s = session!;
    setSaving(true);
    try {
      const completed: WorkoutSession = {
        ...s,
        completedAt: new Date().toISOString(),
        feedbackText: feedback,
        status: 'completed',
      };
      await updateSession(s.id, completed);
      await updateWorkout(workout.id, { status: 'completed' });
      setActiveSession(null);
      setShowFeedbackModal(false);
      navigation.popToTop();
    } finally {
      setSaving(false);
    }
  }

  function confirmExit() {
    Alert.alert('Leave workout?', 'Progress will be lost.', [
      { text: 'Stay', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          await updateSession(session!.id, { status: 'abandoned' });
          await updateWorkout(workout.id, { status: 'planned' });
          setActiveSession(null);
          navigation.goBack();
        },
      },
    ]);
  }

  const exerciseIndexInSorted = exercises.findIndex(
    (e) => e.plannedExerciseId === currentExercise.plannedExerciseId
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={confirmExit}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={[typography.body, { color: colors.error }]}>End</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[typography.headline, { color: colors.textPrimary }]} numberOfLines={1}>
            {workout.name}
          </Text>
          <Text style={[typography.footnote, { color: colors.textSecondary }]}>
            Exercise {exerciseIndexInSorted + 1} of {exercises.length}
          </Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* Exercise progress bar */}
      <View style={styles.progressBar}>
        {exercises.map((ex, i) => (
          <View
            key={ex.plannedExerciseId}
            style={[
              styles.progressSegment,
              {
                backgroundColor: ex.completed
                  ? colors.success
                  : i === exerciseIndexInSorted
                  ? colors.primary
                  : colors.border,
              },
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Exercise list sidebar nav */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.exerciseTabs}
        >
          {exercises.map((ex, i) => (
            <TouchableOpacity
              key={ex.plannedExerciseId}
              style={[
                styles.exerciseTab,
                i === exerciseIndexInSorted && styles.exerciseTabActive,
                ex.completed && styles.exerciseTabDone,
              ]}
              onPress={() => setCurrentExerciseIndex(i)}
            >
              <Text
                style={[
                  typography.footnote,
                  {
                    color: ex.completed
                      ? colors.success
                      : i === exerciseIndexInSorted
                      ? colors.primary
                      : colors.textSecondary,
                    fontWeight: i === exerciseIndexInSorted ? '600' : '400',
                  },
                ]}
                numberOfLines={1}
              >
                {ex.exerciseName}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Current exercise */}
        <View style={styles.exerciseSection}>
          <Text style={[typography.title1, styles.exerciseName]}>
            {currentExercise.exerciseName}
          </Text>

          {/* Sets */}
          {currentExercise.sets.map((set, si) => (
            <SetRow
              key={set.setNumber}
              set={set}
              setIndex={si}
              exerciseIndex={exerciseIndexInSorted}
              totalSets={currentExercise.sets.length}
              onWeightChange={(val) => updateWeight(exerciseIndexInSorted, si, val)}
              onAdjustWeight={(delta) => adjustWeight(exerciseIndexInSorted, si, delta)}
              onMarkDone={() => markSetDone(exerciseIndexInSorted, si)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Difficulty modal */}
      <Modal visible={showDifficultyModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { paddingBottom: insets.bottom + spacing.lg }]}>
            <Text style={[typography.title2, styles.modalTitle]}>
              How hard was {currentExercise.exerciseName}?
            </Text>
            <Text style={[typography.subhead, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.lg }]}>
              Rate difficulty 1–10
            </Text>
            <View style={styles.ratingGrid}>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[
                    styles.ratingBtn,
                    n <= 3 && { borderColor: colors.success },
                    n >= 8 && { borderColor: colors.error },
                  ]}
                  onPress={() => setDifficulty(n)}
                  accessibilityLabel={`Difficulty ${n}`}
                >
                  <Text
                    style={[
                      typography.headline,
                      {
                        color:
                          n <= 3 ? colors.success : n >= 8 ? colors.error : colors.textPrimary,
                      },
                    ]}
                  >
                    {n}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Feedback modal */}
      <Modal visible={showFeedbackModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { paddingBottom: insets.bottom + spacing.lg }]}>
            <Text style={[typography.title2, styles.modalTitle]}>Workout complete!</Text>
            <Text style={[typography.subhead, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.lg }]}>
              Any notes for your trainer?
            </Text>
            <TextInput
              style={styles.feedbackInput}
              value={feedback}
              onChangeText={setFeedback}
              placeholder="How did it feel? Any issues?"
              placeholderTextColor={colors.textDisabled}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <Button
              label="Finish & Save"
              onPress={finishWorkout}
              loading={saving}
              style={{ marginTop: spacing.md }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

interface SetRowProps {
  set: SetLog;
  setIndex: number;
  exerciseIndex: number;
  totalSets: number;
  onWeightChange: (val: string) => void;
  onAdjustWeight: (delta: number) => void;
  onMarkDone: () => void;
}

function SetRow({ set, totalSets, onWeightChange, onAdjustWeight, onMarkDone }: SetRowProps) {
  return (
    <View style={[setStyles.row, set.completed && setStyles.rowDone]}>
      {/* Set badge */}
      <View style={setStyles.setBadge}>
        <Text style={[typography.numericSmall, { color: set.completed ? colors.success : colors.textPrimary }]}>
          {set.setNumber}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>/ {totalSets}</Text>
      </View>

      {/* Reps */}
      <View style={setStyles.repsBlock}>
        <Text style={[typography.numericMed, { color: set.completed ? colors.textSecondary : colors.textPrimary }]}>
          {set.targetReps}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>reps</Text>
      </View>

      {/* Weight stepper */}
      <View style={setStyles.weightBlock}>
        <TouchableOpacity
          style={setStyles.stepBtn}
          onPress={() => onAdjustWeight(-2.5)}
          disabled={set.completed}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[typography.title2, { color: set.completed ? colors.textDisabled : colors.primary }]}>−</Text>
        </TouchableOpacity>
        <View style={setStyles.weightInputWrap}>
          <TextInput
            style={setStyles.weightInput}
            value={String(set.weightKg)}
            onChangeText={onWeightChange}
            keyboardType="decimal-pad"
            editable={!set.completed}
            selectTextOnFocus
            accessibilityLabel={`Weight for set ${set.setNumber}`}
          />
          <Text style={[typography.caption, { color: colors.textSecondary }]}>kg</Text>
        </View>
        <TouchableOpacity
          style={setStyles.stepBtn}
          onPress={() => onAdjustWeight(2.5)}
          disabled={set.completed}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[typography.title2, { color: set.completed ? colors.textDisabled : colors.primary }]}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Done button */}
      {set.completed ? (
        <View style={setStyles.doneTag}>
          <Text style={[typography.footnote, { color: colors.success, fontWeight: '600' }]}>✓</Text>
        </View>
      ) : (
        <TouchableOpacity style={setStyles.markBtn} onPress={onMarkDone} activeOpacity={0.75}>
          <Text style={[typography.footnote, { color: colors.white, fontWeight: '600' }]}>Done</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  progressBar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    gap: 4,
    marginBottom: spacing.sm,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  exerciseTabs: {
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  exerciseTab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 160,
  },
  exerciseTabActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDim,
  },
  exerciseTabDone: {
    borderColor: colors.successDim,
    backgroundColor: colors.successDim,
  },
  exerciseSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  exerciseName: {
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#000000CC',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
  },
  modalTitle: {
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  ratingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  ratingBtn: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackInput: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    ...typography.body,
    minHeight: 100,
  },
});

const setStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  rowDone: {
    opacity: 0.6,
  },
  setBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    width: 40,
    gap: 2,
  },
  repsBlock: {
    alignItems: 'center',
    width: 50,
  },
  weightBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  stepBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weightInputWrap: {
    alignItems: 'center',
    minWidth: 60,
  },
  weightInput: {
    ...typography.numericMed,
    color: colors.textPrimary,
    textAlign: 'center',
    minWidth: 60,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.primary,
    paddingBottom: 2,
  },
  markBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    minWidth: 60,
    alignItems: 'center',
  },
  doneTag: {
    width: 60,
    alignItems: 'center',
  },
});
