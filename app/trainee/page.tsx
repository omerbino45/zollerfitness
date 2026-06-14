'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { subscribeToTraineeWorkouts } from '@/lib/workouts';
import { useUserStore } from '@/store/userStore';
import { Card } from '@/components/Card';
import type { Workout } from '@/types';

function statusColor(s: Workout['status']) {
  if (s === 'completed') return 'text-[#00C853] bg-[#00C85322]';
  if (s === 'active') return 'text-[#FF5A1F] bg-[#FF5A1F22]';
  return 'text-[#8E8E93] bg-[#8E8E9322]';
}
function statusLabel(s: Workout['status']) {
  return s === 'completed' ? 'Done' : s === 'active' ? 'In Progress' : 'Planned';
}

export default function TraineeHomePage() {
  const user = useUserStore((s) => s.currentUser);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToTraineeWorkouts(user.id, (data) => {
      setWorkouts(data.sort((a, b) => (b.scheduledDate ?? b.createdAt).localeCompare(a.scheduledDate ?? a.createdAt)));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  const upcoming = workouts.filter((w) => w.status !== 'completed');
  const past = workouts.filter((w) => w.status === 'completed');

  return (
    <div className="px-4 pt-6">
      <h1 className="text-3xl font-bold text-white">Hey, {user?.name?.split(' ')[0]} 💪</h1>
      <p className="text-[#8E8E93] text-sm mt-1">
        {upcoming.length > 0 ? `${upcoming.length} workout${upcoming.length > 1 ? 's' : ''} waiting` : 'All caught up!'}
      </p>

      {loading ? (
        <div className="flex justify-center pt-16">
          <span className="w-8 h-8 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-3">
          {upcoming.length > 0 && (
            <p className="text-xs text-[#8E8E93] uppercase tracking-widest">Upcoming</p>
          )}
          {upcoming.map((w) => <WorkoutCard key={w.id} workout={w} />)}

          {past.length > 0 && (
            <p className="text-xs text-[#8E8E93] uppercase tracking-widest mt-2">Past</p>
          )}
          {past.map((w) => <WorkoutCard key={w.id} workout={w} />)}

          {workouts.length === 0 && (
            <div className="text-center pt-16">
              <p className="text-[#8E8E93] font-semibold text-lg">No workouts yet</p>
              <p className="text-[#48484A] text-sm mt-1">Your trainer will assign workouts here.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function WorkoutCard({ workout: w }: { workout: Workout }) {
  const canStart = w.status !== 'completed';
  const href = canStart ? `/trainee/workout/${w.id}/active` : `/trainee/workout/${w.id}`;

  return (
    <Link href={href}>
      <Card className="flex flex-col gap-2 active:opacity-75 transition cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="font-semibold text-white">{w.name}</p>
            <p className="text-xs text-[#8E8E93] mt-0.5">
              {w.exercises.length} exercise{w.exercises.length !== 1 ? 's' : ''}
              {w.scheduledDate ? ` · ${new Date(w.scheduledDate).toLocaleDateString('en-IL', { weekday: 'short', month: 'short', day: 'numeric' })}` : ''}
            </p>
          </div>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor(w.status)}`}>
            {statusLabel(w.status)}
          </span>
        </div>
        {canStart && (
          <div className="border-t border-[#3A3A3C] pt-2 mt-1">
            <p className="text-sm font-semibold text-[#FF5A1F]">
              {w.status === 'active' ? 'Continue workout →' : 'Start workout →'}
            </p>
          </div>
        )}
      </Card>
    </Link>
  );
}
