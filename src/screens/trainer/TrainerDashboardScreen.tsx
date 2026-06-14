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
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { getUserById } from '../../lib/users';
import { getWorkoutsForTrainer } from '../../lib/workouts';
import { useUserStore } from '../../store/userStore';
import { Card } from '../../components/Card';
import type { Trainee, Trainer } from '../../types';
import type { TrainerStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<TrainerStackParamList>;

export function TrainerDashboardScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const user = useUserStore((s) => s.currentUser) as Trainer | null;
  const [trainees, setTrainees] = useState<Trainee[]>([]);
  const [workoutCounts, setWorkoutCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const [fetchedTrainees, workouts] = await Promise.all([
        Promise.all((user!.traineeIds ?? []).map((id) => getUserById(id))),
        getWorkoutsForTrainer(user!.id),
      ]);
      const valid = fetchedTrainees.filter((t): t is Trainee => t?.role === 'trainee');
      setTrainees(valid);

      const counts: Record<string, number> = {};
      for (const w of workouts) {
        counts[w.traineeId] = (counts[w.traineeId] ?? 0) + 1;
      }
      setWorkoutCounts(counts);
      setLoading(false);
    }
    load();
  }, [user]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>Dashboard</Text>
          <Text style={[typography.subhead, { color: colors.textSecondary, marginTop: spacing.xs }]}>
            {trainees.length} trainee{trainees.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddTrainee')}
          accessibilityLabel="Add trainee"
        >
          <Text style={[typography.title3, { color: colors.primary }]}>+</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={trainees}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate('TraineeDetail', { traineeId: item.id })}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`View ${item.name}`}
            >
              <Card style={styles.traineeCard}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarLetter}>
                    {item.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.info}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>
                    {item.name}
                  </Text>
                  <Text style={[typography.footnote, { color: colors.textSecondary }]}>
                    {workoutCounts[item.id] ?? 0} workout{workoutCounts[item.id] !== 1 ? 's' : ''}
                    {' · '}
                    {item.weightKg}kg · {item.heightCm}cm
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Card>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[typography.title3, { color: colors.textSecondary }]}>No trainees yet</Text>
              <Text style={[typography.body, { color: colors.textDisabled, marginTop: spacing.xs }]}>
                Tap + to add a trainee.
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
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loader: { flex: 1, alignSelf: 'center' },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xxl },
  traineeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    ...typography.title3,
    color: colors.primary,
  },
  info: { flex: 1, gap: 2 },
  chevron: { fontSize: 24, color: colors.textSecondary, lineHeight: 28 },
  empty: { alignItems: 'center', paddingTop: spacing.xxl },
});
