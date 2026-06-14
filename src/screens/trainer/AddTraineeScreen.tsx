import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { getAllUsers, linkTraineeToTrainer } from '../../lib/users';
import { useUserStore } from '../../store/userStore';
import { ScreenHeader } from '../../components/ScreenHeader';
import type { Trainee, Trainer } from '../../types';
import type { TrainerStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<TrainerStackParamList, 'AddTrainee'>;

export function AddTraineeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const currentUser = useUserStore((s) => s.currentUser) as Trainer | null;
  const setCurrentUser = useUserStore((s) => s.setCurrentUser);
  const [trainees, setTrainees] = useState<Trainee[]>([]);
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState<string | null>(null);

  useEffect(() => {
    getAllUsers()
      .then((users) => {
        const available = users.filter(
          (u): u is Trainee =>
            u.role === 'trainee' && !(currentUser?.traineeIds ?? []).includes(u.id)
        );
        setTrainees(available);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleLink(trainee: Trainee) {
    if (!currentUser) return;
    setLinking(trainee.id);
    try {
      await linkTraineeToTrainer(trainee.id, currentUser.id);
      const updated: Trainer = {
        ...currentUser,
        traineeIds: [...(currentUser.traineeIds ?? []), trainee.id],
      };
      setCurrentUser(updated);
      Alert.alert('Added!', `${trainee.name} is now your trainee.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } finally {
      setLinking(null);
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Add Trainee" onBack={() => navigation.goBack()} />
      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={trainees}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarLetter}>{item.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.info}>
                <Text style={[typography.headline, { color: colors.textPrimary }]}>
                  {item.name}
                </Text>
                <Text style={[typography.footnote, { color: colors.textSecondary }]}>
                  {item.weightKg}kg · {item.heightCm}cm · {item.age}y
                </Text>
              </View>
              <TouchableOpacity
                style={styles.linkBtn}
                onPress={() => handleLink(item)}
                disabled={linking === item.id}
              >
                {linking === item.id ? (
                  <ActivityIndicator color={colors.primary} size="small" />
                ) : (
                  <Text style={[typography.footnote, { color: colors.primary, fontWeight: '600' }]}>
                    Add
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[typography.body, { color: colors.textSecondary }]}>
                No available trainees found.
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
  list: { padding: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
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
  avatarLetter: { ...typography.title3, color: colors.primary },
  info: { flex: 1 },
  linkBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    minWidth: 56,
    alignItems: 'center',
  },
  sep: { height: spacing.sm },
  empty: { alignItems: 'center', paddingTop: spacing.xxl },
});
