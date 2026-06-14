import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { createUser, getUserById } from '../../lib/users';
import { useUserStore } from '../../store/userStore';
import { Button } from '../../components/Button';
import { GOAL_LABELS, type Goal, type Trainer, type Trainee } from '../../types';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'NewUser'>;

type Role = 'trainee' | 'trainer';

export function NewUserScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const setCurrentUser = useUserStore((s) => s.setCurrentUser);

  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('trainee');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(false);

  const allGoals = Object.entries(GOAL_LABELS) as [Goal, string][];

  function toggleGoal(g: Goal) {
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  }

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }
    const id = trimmed.toLowerCase().replace(/\s+/g, '_');

    if (role === 'trainee') {
      if (!age || !weight || !height) {
        Alert.alert('Missing info', 'Please fill in age, weight, and height.');
        return;
      }
      if (goals.length === 0) {
        Alert.alert('Goals required', 'Select at least one goal.');
        return;
      }
    }

    setLoading(true);
    try {
      const existing = await getUserById(id);
      if (existing) {
        Alert.alert('Name taken', 'A user with that name already exists. Try a different name.');
        return;
      }

      if (role === 'trainer') {
        const trainer: Trainer = {
          id,
          name: trimmed,
          role: 'trainer',
          traineeIds: [],
          createdAt: new Date().toISOString(),
        };
        await createUser(trainer);
        setCurrentUser(trainer);
      } else {
        const trainee: Trainee = {
          id,
          name: trimmed,
          role: 'trainee',
          age: parseInt(age, 10),
          weightKg: parseFloat(weight),
          heightCm: parseFloat(height),
          goals,
          createdAt: new Date().toISOString(),
        };
        await createUser(trainee);
        setCurrentUser(trainee);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={[styles.container, { paddingTop: insets.top }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.backBtn}
        >
          <Text style={[typography.body, { color: colors.primary }]}>‹ Back</Text>
        </TouchableOpacity>

        <Text style={[typography.largeTitle, { color: colors.textPrimary, marginBottom: spacing.xs }]}>
          Create account
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.xl }]}>
          You'll be picked from the list next time.
        </Text>

        <Text style={styles.label}>Your name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor={colors.textDisabled}
          autoCapitalize="words"
          returnKeyType="done"
          accessibilityLabel="Name"
        />

        <Text style={[styles.label, { marginTop: spacing.lg }]}>I am a...</Text>
        <View style={styles.roleRow}>
          {(['trainee', 'trainer'] as Role[]).map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.roleChip, role === r && styles.roleChipActive]}
              onPress={() => setRole(r)}
              accessibilityRole="radio"
              accessibilityState={{ selected: role === r }}
            >
              <Text
                style={[
                  typography.headline,
                  { color: role === r ? colors.primary : colors.textSecondary },
                ]}
              >
                {r === 'trainee' ? 'Trainee' : 'Trainer'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {role === 'trainee' && (
          <>
            <View style={styles.row3}>
              <View style={styles.fieldSmall}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  style={styles.input}
                  value={age}
                  onChangeText={setAge}
                  placeholder="25"
                  placeholderTextColor={colors.textDisabled}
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
                  placeholder="75"
                  placeholderTextColor={colors.textDisabled}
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
                  placeholder="175"
                  placeholderTextColor={colors.textDisabled}
                  keyboardType="decimal-pad"
                  accessibilityLabel="Height in cm"
                />
              </View>
            </View>

            <Text style={[styles.label, { marginTop: spacing.lg }]}>Goals (pick all that apply)</Text>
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
          </>
        )}

        <View style={{ marginTop: spacing.xl, paddingBottom: insets.bottom + spacing.md }}>
          <Button label="Create account" onPress={handleCreate} loading={loading} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  backBtn: { marginBottom: spacing.lg },
  label: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 52,
    color: colors.textPrimary,
    ...typography.body,
  },
  roleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  roleChip: {
    flex: 1,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDim,
  },
  row3: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  fieldSmall: { flex: 1 },
  goalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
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
