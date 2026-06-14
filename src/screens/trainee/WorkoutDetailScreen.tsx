import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { Card } from '../../components/Card';
import { ScreenHeader } from '../../components/ScreenHeader';
import type { TraineeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<TraineeStackParamList, 'WorkoutDetail'>;

export function WorkoutDetailScreen({ route, navigation }: Props) {
  const { workout } = route.params;
  const insets = useSafeAreaInsets();

  const sorted = [...workout.exercises].sort((a, b) => a.order - b.order);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader
        title={workout.name}
        subtitle={`${sorted.length} exercises`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {sorted.map((ex, i) => (
          <Card key={ex.id} style={styles.exerciseCard}>
            <View style={styles.exerciseHeader}>
              <View style={styles.indexBadge}>
                <Text style={[typography.footnote, { color: colors.primary, fontWeight: '600' }]}>
                  {i + 1}
                </Text>
              </View>
              <Text style={[typography.headline, { color: colors.textPrimary, flex: 1 }]}>
                {ex.exerciseName}
              </Text>
            </View>
            <View style={styles.setsRow}>
              {ex.sets.map((s) => (
                <View key={s.setNumber} style={styles.setChip}>
                  <Text style={[typography.numericSmall, { color: colors.textPrimary }]}>
                    {s.targetReps}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>reps</Text>
                  <Text style={[typography.footnote, { color: colors.primary, marginTop: 2 }]}>
                    {s.targetWeightKg}kg
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xxl },
  exerciseCard: { gap: spacing.md },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  indexBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  setChip: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.sm,
    alignItems: 'center',
    minWidth: 64,
  },
});
