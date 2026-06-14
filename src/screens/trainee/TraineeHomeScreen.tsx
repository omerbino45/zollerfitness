import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { subscribeToTraineeWorkouts } from '../../lib/workouts';
import { useUserStore } from '../../store/userStore';
import { useWorkoutStore } from '../../store/workoutStore';
import { Card } from '../../components/Card';
import type { Workout } from '../../types';
import type { TraineeStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<TraineeStackParamList>;

function statusColor(status: Workout['status']) {
  if (status === 'completed') return colors.success;
  if (status === 'active') return colors.primary;
  return colors.textSecondary;
}

function statusLabel(status: Workout['status']) {
  if (status === 'completed') return 'Done';
  if (status === 'active') return 'In Progress';
  return 'Planned';
}

function formatDate(iso?: string) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-IL', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function TraineeHomeScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const user = useUserStore((s) => s.currentUser);
  const { workouts, setWorkouts } = useWorkoutStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToTraineeWorkouts(user.id, (data) => {
      setWorkouts(data.sort((a, b) => (b.scheduledDate ?? b.createdAt).localeCompare(a.scheduledDate ?? a.createdAt)));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  const upcoming = workouts.filter((w) => w.status === 'planned' || w.status === 'active');
  const past = workouts.filter((w) => w.status === 'completed');

  function renderWorkout({ item }: { item: Workout }) {
    const canStart = item.status === 'planned' || item.status === 'active';
    return (
      <TouchableOpacity
        onPress={() =>
          canStart
            ? navigation.navigate('ActiveWorkout', { workout: item })
            : navigation.navigate('WorkoutDetail', { workout: item })
        }
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={item.name}
      >
        <Card style={styles.workoutCard}>
          <View style={styles.cardTop}>
            <View style={styles.cardInfo}>
              <Text style={[typography.headline, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 2 }]}>
                {item.exercises.length} exercise{item.exercises.length !== 1 ? 's' : ''}
                {formatDate(item.scheduledDate) ? ` · ${formatDate(item.scheduledDate)}` : ''}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: statusColor(item.status) + '22' }]}>
              <Text style={[typography.caption, { color: statusColor(item.status), fontWeight: '600' }]}>
                {statusLabel(item.status)}
              </Text>
            </View>
          </View>
          {canStart && (
            <View style={styles.startHint}>
              <Text style={[typography.subhead, { color: colors.primary, fontWeight: '600' }]}>
                {item.status === 'active' ? 'Continue workout →' : 'Start workout →'}
              </Text>
            </View>
          )}
        </Card>
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>
          Hey, {user?.name?.split(' ')[0]} 👊
        </Text>
        <Text style={[typography.subhead, { color: colors.textSecondary, marginTop: spacing.xs }]}>
          {upcoming.length > 0
            ? `${upcoming.length} workout${upcoming.length > 1 ? 's' : ''} waiting`
            : 'All caught up!'}
        </Text>
      </View>

      <FlatList
        data={[...upcoming, ...past]}
        keyExtractor={(w) => w.id}
        contentContainerStyle={styles.list}
        renderItem={renderWorkout}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListHeaderComponent={
          upcoming.length > 0 ? (
            <Text style={styles.sectionLabel}>Upcoming</Text>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[typography.title3, { color: colors.textSecondary }]}>No workouts yet</Text>
            <Text style={[typography.body, { color: colors.textDisabled, marginTop: spacing.xs }]}>
              Your trainer will assign workouts here.
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={false}
            tintColor={colors.primary}
            onRefresh={() => {}}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.footnote,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  workoutCard: { gap: spacing.sm },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardInfo: { flex: 1 },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  startHint: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing.xxl,
  },
});
