import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { getSessionsForWorkout } from '../../lib/workouts';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Card } from '../../components/Card';
import type { WorkoutSession } from '../../types';
import type { TrainerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<TrainerStackParamList, 'WorkoutSessionHistory'>;

export function WorkoutSessionHistoryScreen({ route, navigation }: Props) {
  const { workoutId, workoutName } = route.params;
  const insets = useSafeAreaInsets();
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSessionsForWorkout(workoutId)
      .then((s) => setSessions(s.filter((x) => x.status === 'completed')))
      .finally(() => setLoading(false));
  }, [workoutId]);

  function avgDifficulty(session: WorkoutSession) {
    const rated = session.exercises.filter((e) => e.difficultyRating != null);
    if (!rated.length) return null;
    const avg = rated.reduce((sum, e) => sum + (e.difficultyRating ?? 0), 0) / rated.length;
    return avg.toFixed(1);
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title={workoutName} subtitle="Session history" onBack={() => navigation.goBack()} />
      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const avg = avgDifficulty(item);
            return (
              <Card style={styles.sessionCard}>
                <View style={styles.sessionHeader}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>
                    {new Date(item.startedAt).toLocaleDateString('en-IL', {
                      weekday: 'short', month: 'short', day: 'numeric',
                    })}
                  </Text>
                  {avg && (
                    <View style={styles.diffBadge}>
                      <Text style={[typography.footnote, { color: colors.warning, fontWeight: '600' }]}>
                        Difficulty {avg}/10
                      </Text>
                    </View>
                  )}
                </View>

                {item.feedbackText ? (
                  <Text style={[typography.subhead, { color: colors.textSecondary }]}>
                    "{item.feedbackText}"
                  </Text>
                ) : null}

                {item.exercises.map((ex) => (
                  <View key={ex.plannedExerciseId} style={styles.exRow}>
                    <Text style={[typography.footnote, { color: colors.textPrimary, flex: 1 }]}>
                      {ex.exerciseName}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>
                      {ex.sets.filter((s) => s.completed).length}/{ex.sets.length} sets
                    </Text>
                    {ex.difficultyRating != null && (
                      <Text style={[typography.caption, { color: colors.warning, marginLeft: spacing.sm }]}>
                        {ex.difficultyRating}/10
                      </Text>
                    )}
                  </View>
                ))}
              </Card>
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[typography.body, { color: colors.textSecondary }]}>
                No completed sessions yet.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loader: { flex: 1 },
  list: { padding: spacing.md, paddingBottom: spacing.xxl },
  sessionCard: { gap: spacing.sm },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  diffBadge: {
    backgroundColor: colors.warning + '22',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  exRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  empty: { alignItems: 'center', paddingTop: spacing.xxl },
});
