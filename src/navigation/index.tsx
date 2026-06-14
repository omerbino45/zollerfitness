import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { colors } from '../constants/theme';
import { useUserStore } from '../store/userStore';

// Auth
import { LoginScreen } from '../screens/auth/LoginScreen';
import { NewUserScreen } from '../screens/auth/NewUserScreen';

// Trainee
import { TraineeHomeScreen } from '../screens/trainee/TraineeHomeScreen';
import { WorkoutDetailScreen } from '../screens/trainee/WorkoutDetailScreen';
import { ActiveWorkoutScreen } from '../screens/trainee/ActiveWorkoutScreen';

// Trainer
import { TrainerDashboardScreen } from '../screens/trainer/TrainerDashboardScreen';
import { AddTraineeScreen } from '../screens/trainer/AddTraineeScreen';
import { TraineeDetailScreen } from '../screens/trainer/TraineeDetailScreen';
import { CreateWorkoutScreen } from '../screens/trainer/CreateWorkoutScreen';
import { WorkoutSessionHistoryScreen } from '../screens/trainer/WorkoutSessionHistoryScreen';

// Shared
import { ProfileScreen } from '../screens/shared/ProfileScreen';

import type {
  AuthStackParamList,
  TraineeStackParamList,
  TrainerStackParamList,
} from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const TraineeStack = createNativeStackNavigator<TraineeStackParamList>();
const TrainerStack = createNativeStackNavigator<TrainerStackParamList>();

const Tab = createBottomTabNavigator();

function tabIcon(route: { name: string }, focused: boolean, color: string) {
  const icons: Record<string, string> = {
    Workouts: '🏋️',
    Dashboard: '📊',
    Profile: '👤',
  };
  return <Text style={{ fontSize: 20 }}>{icons[route.name] ?? '•'}</Text>;
}

function TraineeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIcon: ({ focused, color }) => tabIcon(route, focused, color),
      })}
    >
      <Tab.Screen name="Workouts" component={TraineeHomeScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function TrainerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIcon: ({ focused, color }) => tabIcon(route, focused, color),
      })}
    >
      <Tab.Screen name="Dashboard" component={TrainerDashboardScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function TraineeNavigator() {
  return (
    <TraineeStack.Navigator screenOptions={{ headerShown: false }}>
      <TraineeStack.Screen name="TraineeTabs" component={TraineeTabs} />
      <TraineeStack.Screen name="WorkoutDetail" component={WorkoutDetailScreen} />
      <TraineeStack.Screen
        name="ActiveWorkout"
        component={ActiveWorkoutScreen}
        options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
      />
    </TraineeStack.Navigator>
  );
}

function TrainerNavigator() {
  return (
    <TrainerStack.Navigator screenOptions={{ headerShown: false }}>
      <TrainerStack.Screen name="TrainerTabs" component={TrainerTabs} />
      <TrainerStack.Screen name="AddTrainee" component={AddTraineeScreen} />
      <TrainerStack.Screen name="TraineeDetail" component={TraineeDetailScreen} />
      <TrainerStack.Screen name="CreateWorkout" component={CreateWorkoutScreen} />
      <TrainerStack.Screen name="WorkoutSessionHistory" component={WorkoutSessionHistoryScreen} />
    </TrainerStack.Navigator>
  );
}

export function AppNavigator() {
  const currentUser = useUserStore((s) => s.currentUser);

  return (
    <NavigationContainer>
      {!currentUser ? (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="NewUser" component={NewUserScreen} />
        </AuthStack.Navigator>
      ) : currentUser.role === 'trainer' ? (
        <TrainerNavigator />
      ) : (
        <TraineeNavigator />
      )}
    </NavigationContainer>
  );
}
