import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { updateTrainee } from '../../lib/users';
import { useUserStore } from '../../store/userStore';
import { Button } from '../../components/Button';
import { GOAL_LABELS, type Goal, type Trainee } from '../../types';

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, setCurrentUser } = useUserStore();

  const isTrainee = currentUser?.role === 'trainee';
  const trainee = isTrainee ? (currentUser as Trainee) : null;

  const [weight, setWeight] = useState(String(trainee?.weightKg ?? ''));
  const [height, setHeight] = useState(String(trainee?.heightCm ?? ''));
  const [age, setAge] = useState(String(trainee?.age ?? ''));
  const [goals, setGoals] = useState<Goal[]>(trainee?.goals ?? []);
  const [saving, setSaving] = useState(false);

  const allGoals = Object.entries(GOAL_LABELS) as [Goal, string][];

  function toggleGoal(g: Goal) {
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  }

  async function handleSave() {
    if (!trainee) return;
    setSaving(true);
    try {
      const updates = {
        weightKg: parseFloat(weight) || trainee.weightKg,
        heightCm: parseFloat(height) || trainee.heightCm,
        age: parseInt(age, 10) || trainee.age,
        goals,
      };
      await updateTrainee(trainee.id, updates);
      setCurrentUser({ ...trainee, ...updates });
      Alert.alert('Saved', 'Profile updated.');
    } finally {
      setSaving(false);
    }
  }

  if (!currentUser) return null;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={[styles.container, { paddingTop: insets.top }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[typography.largeTitle, { color: colors.textPrimary, marginBottom: spacing.xs }]}>
          {currentUser.name}
        </Text>
        <Text style={[typography.subhead, { color: colors.textSecondary, marginBottom: spacing.xl }]}>
          {currentUser.role === 'trainer' ? 'Trainer' : 'Trainee'}
        </Text>

        {isTrainee && (
          <>
            <View style={styles.row3}>
              <View style={styles.fieldSmall}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  style={styles.input}
                  value={age}
                  onChangeText={setAge}
                  keyboardType="number-pad"
                  accessibilityLabel="Age"
                />
              </View>
              <View style={styles.fieldSmall}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  accessibilityLabel="Weight in kg"
                />
              </View>
              <View style={styles.fieldSmall}>
                <Text style={styles.label}>Height (cm)</Text>
                <TextInput
                  style={styles.input}
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="decimal-pad"
                  accessibilityLabel="Height in cm"
                />
              </View>
            </View>

            <Text style={[styles.label, { marginTop: spacing.lg }]}>Goals</Text>
            <View style={styles.goalsGrid}>
              {allGoals.map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.goalChip, goals.includes(key) && styles.goalChipActive]}
                  onPress={() => toggleGoal(key)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: goals.includes(key) }}
                >
                  <Text
                    style={[
                      typography.subhead,
                      {
                        color: goals.includes(key) ? colors.primary : colors.textSecondary,
                        fontWeight: goals.includes(key) ? '600' : '400',
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button
              label="Save changes"
              onPress={handleSave}
              loading={saving}
              style={{ marginTop: spacing.xl }}
            />
          </>
        )}

        <Button
          label="Log out"
          variant="ghost"
          onPress={() => setCurrentUser(null)}
          style={{ marginTop: spacing.lg }}
        />
      </ScrollView>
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
    paddingHorizontal: spacing.sm,
    height: 52,
    color: colors.textPrimary,
    ...typography.body,
    textAlign: 'center',
  },
  row3: { flexDirection: 'row', gap: spacing.sm },
  fieldSmall: { flex: 1 },
  goalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  goalChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  goalChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDim,
  },
});
