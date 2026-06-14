import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing, typography, radius } from '../../constants/theme';
import { getAllUsers } from '../../lib/users';
import { useUserStore } from '../../store/userStore';
import { Button } from '../../components/Button';
import type { AppUser } from '../../types';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const setCurrentUser = useUserStore((s) => s.setCurrentUser);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState<string | null>(null);

  useEffect(() => {
    getAllUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  }, []);

  function handleSelectUser(user: AppUser) {
    setSelecting(user.id);
    setCurrentUser(user);
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.hero}>
        <Text style={[typography.largeTitle, styles.appName]}>Zoller</Text>
        <Text style={[typography.largeTitle, styles.appNameAccent]}>Fitness</Text>
        <Text style={[typography.subhead, styles.tagline]}>Train smart. Track everything.</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} size="large" style={styles.loader} />
      ) : (
        <>
          {users.length > 0 && (
            <>
              <Text style={[typography.headline, styles.sectionLabel]}>Who are you?</Text>
              <FlatList
                data={users}
                keyExtractor={(u) => u.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.userRow}
                    onPress={() => handleSelectUser(item)}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel={`Login as ${item.name}`}
                  >
                    <View style={styles.avatar}>
                      <Text style={styles.avatarLetter}>
                        {item.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.userInfo}>
                      <Text style={[typography.headline, { color: colors.textPrimary }]}>
                        {item.name}
                      </Text>
                      <Text style={[typography.footnote, { color: colors.textSecondary }]}>
                        {item.role === 'trainer' ? 'Trainer' : 'Trainee'}
                      </Text>
                    </View>
                    {selecting === item.id ? (
                      <ActivityIndicator color={colors.primary} size="small" />
                    ) : (
                      <Text style={styles.chevron}>›</Text>
                    )}
                  </TouchableOpacity>
                )}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
              />
            </>
          )}

          <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
            <Button
              label="New User"
              variant="secondary"
              onPress={() => navigation.navigate('NewUser', { name: '' })}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  appName: {
    color: colors.textPrimary,
    lineHeight: 40,
  },
  appNameAccent: {
    color: colors.primary,
    lineHeight: 40,
  },
  tagline: {
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  loader: {
    flex: 1,
    alignSelf: 'center',
  },
  sectionLabel: {
    color: colors.textSecondary,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  userRow: {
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
  avatarLetter: {
    ...typography.title3,
    color: colors.primary,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  chevron: {
    fontSize: 24,
    color: colors.textSecondary,
    lineHeight: 28,
  },
  separator: {
    height: spacing.sm,
  },
  footer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
});
