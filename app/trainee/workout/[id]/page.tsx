'use client';
import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getWorkoutsForTrainee } from '@/lib/workouts';
import { useUserStore } from '@/store/userStore';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Card } from '@/components/Card';
import type { Workout } from '@/types';

export default function WorkoutDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const user = useUserStore((s) => s.currentUser);
  const [workout, setWorkout] = useState<Workout | null>(null);

  useEffect(() => {
    if (!user) return;
    getWorkoutsForTrainee(user.id).then((ws) => {
      setWorkout(ws.find((w) => w.id === id) ?? null);
    });
  }, [user, id]);

  if (!workout) return (
    <div className="flex justify-center pt-16">
      <span className="w-8 h-8 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" />
    </div>
  );

  const sorted = [...workout.exercises].sort((a, b) => a.order - b.order);

  return (
    <div>
      <ScreenHeader title={workout.name} subtitle={`${sorted.length} exercises`} />
      <div className="px-4 py-4 flex flex-col gap-3">
        {sorted.map((ex, i) => (
          <Card key={ex.id}>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-7 h-7 rounded-full bg-[#FF5A1F22] flex items-center justify-center text-[#FF5A1F] text-xs font-bold shrink-0">
                {i + 1}
              </span>
              <p className="font-semibold text-white">{ex.exerciseName}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ex.sets.map((s) => (
                <div key={s.setNumber} className="bg-[#1C1C1E] rounded-xl p-3 text-center min-w-[64px]">
                  <p className="font-bold text-white text-lg">{s.targetReps}</p>
                  <p className="text-[#8E8E93] text-xs">reps</p>
                  <p className="text-[#FF5A1F] text-xs mt-1">{s.targetWeightKg}kg</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
