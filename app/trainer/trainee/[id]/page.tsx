'use client';
import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { getUserById } from '@/lib/users';
import { getWorkoutsForTrainee } from '@/lib/workouts';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Card } from '@/components/Card';
import { GOAL_LABELS } from '@/types';
import type { Trainee, Workout } from '@/types';

export default function TraineeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [trainee, setTrainee] = useState<Trainee | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [t, ws] = await Promise.all([getUserById(id), getWorkoutsForTrainee(id)]);
      if (t?.role === 'trainee') setTrainee(t as Trainee);
      setWorkouts(ws.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <div className="flex justify-center pt-16"><span className="w-8 h-8 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" /></div>;
  if (!trainee) return null;

  return (
    <div>
      <ScreenHeader title={trainee.name} />
      <div className="px-4 py-4 flex flex-col gap-4">
        {/* Stats */}
        <Card>
          <div className="flex justify-around mb-3">
            {[['Age', `${trainee.age}y`], ['Weight', `${trainee.weightKg}kg`], ['Height', `${trainee.heightCm}cm`]].map(([l, v]) => (
              <div key={l} className="text-center">
                <p className="text-xl font-bold text-white">{v}</p>
                <p className="text-xs text-[#8E8E93]">{l}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {trainee.goals.map((g) => (
              <span key={g} className="px-3 py-1 rounded-full bg-[#FF5A1F22] text-[#FF5A1F] text-xs font-medium">
                {GOAL_LABELS[g]}
              </span>
            ))}
          </div>
        </Card>

        {/* New workout CTA */}
        <Link
          href={`/trainer/trainee/${id}/create-workout`}
          className="w-full h-13 bg-[#FF5A1F] rounded-xl text-white font-semibold flex items-center justify-center active:opacity-75 transition"
        >
          + New Workout
        </Link>

        {/* Workout list */}
        {workouts.length > 0 && (
          <>
            <p className="text-xs text-[#8E8E93] uppercase tracking-widest">Workouts</p>
            <div className="flex flex-col gap-2">
              {workouts.map((w) => (
                w.status === 'completed' ? (
                  <Link key={w.id} href={`/trainer/workout/${w.id}/history`}>
                    <Card className="flex items-center active:opacity-75 transition cursor-pointer">
                      <div className="flex-1">
                        <p className="font-semibold text-white">{w.name}</p>
                        <p className="text-xs text-[#8E8E93]">{w.exercises.length} exercises · completed</p>
                      </div>
                      <span className="text-[#FF5A1F] text-sm">View →</span>
                    </Card>
                  </Link>
                ) : (
                  <Card key={w.id}>
                    <p className="font-semibold text-white">{w.name}</p>
                    <p className="text-xs text-[#8E8E93]">{w.exercises.length} exercises · {w.status}</p>
                  </Card>
                )
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
