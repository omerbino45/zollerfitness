import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { getUserById } from '../../lib/users';
import { getWorkoutsForTrainee } from '../../lib/workouts';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { GOAL_LABELS } from '../../types';
import type { Trainee, Workout } from '../../types';
import type { TrainerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<TrainerStackParamList, 'TraineeDetail'>;

export function TraineeDetailScreen({ route, navigation }: Props) {
  const { traineeId } = route.params;
  const insets = useSafeAreaInsets();
  const [trainee, setTrainee] = useState<Trainee | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [t, ws] = await Promise.all([
        getUserById(traineeId),
        getWorkoutsForTrainee(traineeId),
      ]);
      if (t?.role === 'trainee') setTrainee(t as Trainee);
      setWorkouts(ws.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      setLoading(false);
    }
    load();
  }, [traineeId]);

  if (loading) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!trainee) return null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title={trainee.name} onBack={() => navigation.goBack()} />
      <FlatList
        data={workouts}
        keyExtractor={(w) => w.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            {/* Stats */}
            <Card style={styles.statsCard}>
              <View style={styles.statsRow}>
                <StatItem label="Age" value={`${trainee.age}y`} />
                <StatItem label="Weight" value={`${trainee.weightKg}kg`} />
                <StatItem label="Height" value={`${trainee.heightCm}cm`} />
              </View>
              <View style={styles.goalsWrap}>
                {trainee.goals.map((g) => (
                  <View key={g} style={styles.goalBadge}>
                    <Text style={[typography.caption, { color: colors.primary }]}>
                      {GOAL_LABELS[g]}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>

            <Button
              label="+ New Workout"
              onPress={() => navigation.navigate('CreateWorkout', { traineeId })}
              style={{ marginBottom: spacing.md }}
            />

            {workouts.length > 0 && (
              <Text style={styles.sectionLabel}>Workouts</Text>
            )}
          </>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              item.status === 'completed'
                ? navigation.navigate('WorkoutSessionHistory', {
                    workoutId: item.id,
                    workoutName: item.name,
                  })
                : undefined
            }
            activeOpacity={item.status === 'completed' ? 0.75 : 1}
          >
            <Card style={styles.workoutRow}>
              <View style={styles.workoutInfo}>
                <Text style={[typography.headline, { color: colors.textPrimary }]}>
                  {item.name}
                </Text>
                <Text style={[typography.footnote, { color: colors.textSecondary }]}>
                  {item.exercises.length} exercises · {item.status}
                </Text>
              </View>
              {item.status === 'completed' && (
                <Text style={[typography.footnote, { color: colors.primary }]}>View →</Text>
              )}
            </Card>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              No workouts assigned yet.
            </Text>
          </View>
        }
      />
    </View>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={statStyles.item}>
      <Text style={[typography.numericSmall, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[typography.caption, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  item: { flex: 1, alignItems: 'center', gap: 2 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  list: { padding: spacing.md, paddingBottom: spacing.xxl },
  statsCard: { marginBottom: spacing.md, gap: spacing.md },
  statsRow: { flexDirection: 'row' },
  goalsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  goalBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.primaryDim,
  },
  sectionLabel: {
    ...typography.footnote,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  workoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workoutInfo: { flex: 1, gap: 2 },
  empty: { alignItems: 'center', paddingTop: spacing.lg },
});
