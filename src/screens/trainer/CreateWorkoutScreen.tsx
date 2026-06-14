import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { createWorkout } from '../../lib/workouts';
import { getCustomExercises, addCustomExercise } from '../../lib/exercises';
import { useUserStore } from '../../store/userStore';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EXERCISE_LIBRARY, type PlannedExercise, type PlannedSet, type Workout } from '../../types';
import type { TrainerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<TrainerStackParamList, 'CreateWorkout'>;

interface DraftExercise {
  id: string;
  exerciseName: string;
  sets: { reps: string; weight: string }[];
}

export function CreateWorkoutScreen({ route, navigation }: Props) {
  const { traineeId } = route.params;
  const insets = useSafeAreaInsets();
  const user = useUserStore((s) => s.currentUser);

  const [workoutName, setWorkoutName] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [exercises, setExercises] = useState<DraftExercise[]>([]);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [customExercises, setCustomExercises] = useState<string[]>([]);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getCustomExercises(user.id).then((items) =>
      setCustomExercises(items.map((i) => i.name))
    );
  }, [user]);

  const allExercises = Array.from(new Set([...EXERCISE_LIBRARY, ...customExercises])).sort();

  function addExercise(name: string) {
    setExercises((prev) => [
      ...prev,
      {
        id: uuid(),
        exerciseName: name,
        sets: [{ reps: '10', weight: '20' }],
      },
    ]);
    setShowExercisePicker(false);
  }

  async function handleAddCustom() {
    const name = newExerciseName.trim();
    if (!name || !user) return;
    const item = { id: uuid(), name, trainerId: user.id };
    await addCustomExercise(item);
    setCustomExercises((prev) => [...prev, name]);
    setNewExerciseName('');
    addExercise(name);
  }

  function updateSet(exId: string, setIdx: number, field: 'reps' | 'weight', value: string) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id !== exId
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s, i) => (i === setIdx ? { ...s, [field]: value } : s)),
            }
      )
    );
  }

  function addSet(exId: string) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id !== exId ? ex : { ...ex, sets: [...ex.sets, { reps: '10', weight: '20' }] }
      )
    );
  }

  function removeSet(exId: string, setIdx: number) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id !== exId
          ? ex
          : { ...ex, sets: ex.sets.filter((_, i) => i !== setIdx) }
      )
    );
  }

  function removeExercise(exId: string) {
    setExercises((prev) => prev.filter((ex) => ex.id !== exId));
  }

  async function handleSave() {
    if (!workoutName.trim()) {
      Alert.alert('Name required', 'Give this workout a name.');
      return;
    }
    if (exercises.length === 0) {
      Alert.alert('No exercises', 'Add at least one exercise.');
      return;
    }

    setSaving(true);
    try {
      const plannedExercises: PlannedExercise[] = exercises.map((ex, order) => ({
        id: ex.id,
        exerciseName: ex.exerciseName,
        order,
        sets: ex.sets.map((s, si) => ({
          setNumber: si + 1,
          targetReps: parseInt(s.reps, 10) || 10,
          targetWeightKg: parseFloat(s.weight) || 0,
        })),
      }));

      const workout: Workout = {
        id: uuid(),
        trainerId: user!.id,
        traineeId,
        name: workoutName.trim(),
        scheduledDate: scheduledDate || undefined,
        exercises: plannedExercises,
        createdAt: new Date().toISOString(),
        status: 'planned',
      };

      await createWorkout(workout);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ScreenHeader
          title="New Workout"
          onBack={() => navigation.goBack()}
          right={
            <TouchableOpacity onPress={handleSave} disabled={saving}>
              <Text style={[typography.headline, { color: saving ? colors.textDisabled : colors.primary }]}>
                Save
              </Text>
            </TouchableOpacity>
          }
        />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {/* Workout name */}
          <Text style={styles.label}>Workout name</Text>
          <TextInput
            style={styles.input}
            value={workoutName}
            onChangeText={setWorkoutName}
            placeholder="e.g. Push Day A"
            placeholderTextColor={colors.textDisabled}
            returnKeyType="done"
          />

          <Text style={[styles.label, { marginTop: spacing.md }]}>Scheduled date (optional)</Text>
          <TextInput
            style={styles.input}
            value={scheduledDate}
            onChangeText={setScheduledDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textDisabled}
            keyboardType="numbers-and-punctuation"
            returnKeyType="done"
          />

          {/* Exercises */}
          <Text style={[styles.label, { marginTop: spacing.lg }]}>Exercises</Text>
          {exercises.map((ex, exIdx) => (
            <Card key={ex.id} style={styles.exerciseCard}>
              <View style={styles.exHeader}>
                <Text style={[typography.headline, { color: colors.textPrimary, flex: 1 }]}>
                  {ex.exerciseName}
                </Text>
                <TouchableOpacity onPress={() => removeExercise(ex.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Text style={[typography.body, { color: colors.error }]}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Set rows */}
              {ex.sets.map((s, si) => (
                <View key={si} style={styles.setRow}>
                  <Text style={[typography.footnote, { color: colors.textSecondary, width: 44 }]}>
                    Set {si + 1}
                  </Text>
                  <View style={styles.setField}>
                    <Text style={styles.setFieldLabel}>Reps</Text>
                    <TextInput
                      style={styles.setInput}
                      value={s.reps}
                      onChangeText={(v) => updateSet(ex.id, si, 'reps', v)}
                      keyboardType="number-pad"
                    />
                  </View>
                  <View style={styles.setField}>
                    <Text style={styles.setFieldLabel}>kg</Text>
                    <TextInput
                      style={styles.setInput}
                      value={s.weight}
                      onChangeText={(v) => updateSet(ex.id, si, 'weight', v)}
                      keyboardType="decimal-pad"
                    />
                  </View>
                  {ex.sets.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeSet(ex.id, si)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={[typography.body, { color: colors.textDisabled }]}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              <TouchableOpacity onPress={() => addSet(ex.id)} style={styles.addSetBtn}>
                <Text style={[typography.footnote, { color: colors.primary, fontWeight: '600' }]}>
                  + Add set
                </Text>
              </TouchableOpacity>
            </Card>
          ))}

          <TouchableOpacity
            style={styles.addExBtn}
            onPress={() => setShowExercisePicker(true)}
          >
            <Text style={[typography.headline, { color: colors.primary }]}>+ Add exercise</Text>
          </TouchableOpacity>

          <Button
            label="Save workout"
            onPress={handleSave}
            loading={saving}
            style={{ marginTop: spacing.lg }}
          />
        </ScrollView>
      </View>

      {/* Exercise picker modal */}
      <Modal visible={showExercisePicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { paddingBottom: insets.bottom + spacing.lg }]}>
            <View style={styles.modalHeader}>
              <Text style={[typography.title3, { color: colors.textPrimary }]}>Select Exercise</Text>
              <TouchableOpacity onPress={() => setShowExercisePicker(false)}>
                <Text style={[typography.body, { color: colors.primary }]}>Done</Text>
              </TouchableOpacity>
            </View>

            {/* Add custom */}
            <View style={styles.addCustomRow}>
              <TextInput
                style={[styles.input, styles.customInput]}
                value={newExerciseName}
                onChangeText={setNewExerciseName}
                placeholder="Add custom exercise..."
                placeholderTextColor={colors.textDisabled}
                returnKeyType="done"
                onSubmitEditing={handleAddCustom}
              />
              <TouchableOpacity
                style={styles.addCustomBtn}
                onPress={handleAddCustom}
                disabled={!newExerciseName.trim()}
              >
                <Text style={[typography.footnote, { color: colors.primary, fontWeight: '600' }]}>Add</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={allExercises}
              keyExtractor={(e) => e}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.exerciseItem}
                  onPress={() => addExercise(item)}
                >
                  <Text style={[typography.body, { color: colors.textPrimary }]}>{item}</Text>
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => (
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />
              )}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  label: {
    ...typography.footnote,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 52,
    color: colors.textPrimary,
    ...typography.body,
  },
  exerciseCard: { marginBottom: spacing.sm, gap: spacing.sm },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  setField: { flex: 1, gap: 2 },
  setFieldLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  setInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    height: 40,
    color: colors.textPrimary,
    ...typography.numericSmall,
    textAlign: 'center',
  },
  addSetBtn: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  addExBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    marginTop: spacing.sm,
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
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addCustomRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  customInput: { flex: 1, height: 44 },
  addCustomBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  exerciseItem: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
});
