'use client';
import { use, useEffect, useState } from 'react';
import { getSessionsForWorkout } from '@/lib/workouts';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Card } from '@/components/Card';
import type { WorkoutSession } from '@/types';

export default function WorkoutHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSessionsForWorkout(id)
      .then((s) => setSessions(s.filter((x) => x.status === 'completed')))
      .finally(() => setLoading(false));
  }, [id]);

  function avgDiff(session: WorkoutSession) {
    const rated = session.exercises.filter((e) => e.difficultyRating != null);
    if (!rated.length) return null;
    return (rated.reduce((s, e) => s + (e.difficultyRating ?? 0), 0) / rated.length).toFixed(1);
  }

  return (
    <div>
      <ScreenHeader title="Session History" />
      <div className="px-4 py-4 flex flex-col gap-3">
        {loading ? (
          <div className="flex justify-center pt-8">
            <span className="w-8 h-8 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-center text-[#8E8E93] pt-8">No completed sessions yet.</p>
        ) : sessions.map((session) => {
          const avg = avgDiff(session);
          return (
            <Card key={session.id} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-white">
                  {new Date(session.startedAt).toLocaleDateString('en-IL', { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
                {avg && (
                  <span className="px-3 py-1 rounded-full bg-[#FF9F0A22] text-[#FF9F0A] text-xs font-semibold">
                    Difficulty {avg}/10
                  </span>
                )}
              </div>
              {session.feedbackText && (
                <p className="text-[#8E8E93] text-sm italic">"{session.feedbackText}"</p>
              )}
              <div className="flex flex-col gap-1 border-t border-[#3A3A3C] pt-2">
                {session.exercises.map((ex) => (
                  <div key={ex.plannedExerciseId} className="flex items-center">
                    <p className="flex-1 text-sm text-white">{ex.exerciseName}</p>
                    <p className="text-xs text-[#8E8E93]">{ex.sets.filter((s) => s.completed).length}/{ex.sets.length} sets</p>
                    {ex.difficultyRating != null && (
                      <p className="text-xs text-[#FF9F0A] ml-3">{ex.difficultyRating}/10</p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
