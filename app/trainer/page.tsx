'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getUserById } from '@/lib/users';
import { getWorkoutsForTrainer } from '@/lib/workouts';
import { useUserStore } from '@/store/userStore';
import { Card } from '@/components/Card';
import type { Trainee, Trainer } from '@/types';

export default function TrainerDashboardPage() {
  const user = useUserStore((s) => s.currentUser) as Trainer | null;
  const [trainees, setTrainees] = useState<Trainee[]>([]);
  const [workoutCounts, setWorkoutCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const [fetched, workouts] = await Promise.all([
        Promise.all((user!.traineeIds ?? []).map((id) => getUserById(id))),
        getWorkoutsForTrainer(user!.id),
      ]);
      setTrainees(fetched.filter((t): t is Trainee => t?.role === 'trainee'));
      const counts: Record<string, number> = {};
      for (const w of workouts) counts[w.traineeId] = (counts[w.traineeId] ?? 0) + 1;
      setWorkoutCounts(counts);
      setLoading(false);
    }
    load();
  }, [user]);

  return (
    <div className="px-4 pt-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-[#8E8E93] text-sm mt-1">{trainees.length} trainee{trainees.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          href="/trainer/add-trainee"
          className="w-11 h-11 rounded-full bg-[#FF5A1F22] flex items-center justify-center text-[#FF5A1F] text-2xl"
        >
          +
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center pt-8">
          <span className="w-8 h-8 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" />
        </div>
      ) : trainees.length === 0 ? (
        <div className="text-center pt-16">
          <p className="text-[#8E8E93] font-semibold text-lg">No trainees yet</p>
          <p className="text-[#48484A] text-sm mt-1">Tap + to add one.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {trainees.map((t) => (
            <Link key={t.id} href={`/trainer/trainee/${t.id}`}>
              <Card className="flex items-center gap-4 active:opacity-75 transition cursor-pointer">
                <div className="w-11 h-11 rounded-full bg-[#FF5A1F22] flex items-center justify-center shrink-0">
                  <span className="text-[#FF5A1F] text-xl font-bold">{t.name.charAt(0).toUpperCase()}</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-[#8E8E93] mt-0.5">
                    {workoutCounts[t.id] ?? 0} workout{workoutCounts[t.id] !== 1 ? 's' : ''} · {t.weightKg}kg · {t.heightCm}cm
                  </p>
                </div>
                <span className="text-[#8E8E93] text-2xl">›</span>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
