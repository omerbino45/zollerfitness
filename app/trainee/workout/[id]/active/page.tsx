'use client';
import { use, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuid } from 'uuid';
import { getWorkoutsForTrainee, createSession, updateSession, updateWorkout } from '@/lib/workouts';
import { useUserStore } from '@/store/userStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { Button } from '@/components/Button';
import type { ExerciseLog, SetLog, Workout, WorkoutSession } from '@/types';

export default function ActiveWorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const user = useUserStore((s) => s.currentUser);
  const { activeSession, setActiveSession, updateActiveSession } = useWorkoutStore();

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [showDifficulty, setShowDifficulty] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [sessionId] = useState(() => uuid());

  useEffect(() => {
    if (!user) return;
    getWorkoutsForTrainee(user.id).then((ws) => {
      const w = ws.find((x) => x.id === id);
      if (!w) return;
      setWorkout(w);

      if (activeSession?.workoutId === id) return;

      const exercises: ExerciseLog[] = [...w.exercises]
        .sort((a, b) => a.order - b.order)
        .map((ex) => ({
          plannedExerciseId: ex.id,
          exerciseName: ex.exerciseName,
          order: ex.order,
          sets: ex.sets.map((s) => ({
            setNumber: s.setNumber,
            targetReps: s.targetReps,
            weightKg: s.targetWeightKg,
            completed: false,
          })),
          completed: false,
        }));

      const session: WorkoutSession = {
        id: sessionId,
        workoutId: id,
        traineeId: user.id,
        exercises,
        startedAt: new Date().toISOString(),
        status: 'active',
      };

      setActiveSession(session);
      createSession(session).catch(console.error);
      updateWorkout(id, { status: 'active' }).catch(console.error);
    });
  }, [user, id]);

  function adjustWeight(exIdx: number, setIdx: number, delta: number) {
    updateActiveSession((s) => ({
      ...s,
      exercises: s.exercises.map((ex, ei) =>
        ei !== exIdx ? ex : {
          ...ex,
          sets: ex.sets.map((set, si) =>
            si !== setIdx ? set : { ...set, weightKg: Math.max(0, parseFloat((set.weightKg + delta).toFixed(1))) }
          ),
        }
      ),
    }));
  }

  function setWeight(exIdx: number, setIdx: number, val: string) {
    const num = parseFloat(val);
    updateActiveSession((s) => ({
      ...s,
      exercises: s.exercises.map((ex, ei) =>
        ei !== exIdx ? ex : {
          ...ex,
          sets: ex.sets.map((set, si) =>
            si !== setIdx ? set : { ...set, weightKg: isNaN(num) ? 0 : num }
          ),
        }
      ),
    }));
  }

  function markSetDone(exIdx: number, setIdx: number) {
    updateActiveSession((s) => {
      const exs = s.exercises.map((ex, ei) => {
        if (ei !== exIdx) return ex;
        const sets = ex.sets.map((set, si) =>
          si === setIdx ? { ...set, completed: true, completedAt: new Date().toISOString() } : set
        );
        return { ...ex, sets, completed: sets.every((set) => set.completed) };
      });
      return { ...s, exercises: exs };
    });

    const ex = activeSession!.exercises[exIdx];
    const allDone = ex.sets.every((set, si) => si === setIdx || set.completed);
    if (allDone) setTimeout(() => setShowDifficulty(true), 200);
  }

  function setDifficulty(rating: number) {
    updateActiveSession((s) => ({
      ...s,
      exercises: s.exercises.map((ex, ei) =>
        ei === currentExIdx ? { ...ex, difficultyRating: rating } : ex
      ),
    }));
    setShowDifficulty(false);
    if (currentExIdx < (activeSession?.exercises.length ?? 1) - 1) {
      setCurrentExIdx((i) => i + 1);
    } else {
      setTimeout(() => setShowFeedback(true), 200);
    }
  }

  async function finishWorkout() {
    const s = activeSession!;
    setSaving(true);
    try {
      const completed: WorkoutSession = { ...s, completedAt: new Date().toISOString(), feedbackText: feedback, status: 'completed' };
      await updateSession(s.id, completed);
      await updateWorkout(id, { status: 'completed' });
      setActiveSession(null);
      router.replace('/trainee');
    } finally {
      setSaving(false);
    }
  }

  async function confirmExit() {
    if (!confirm('Leave workout? Progress will be lost.')) return;
    if (activeSession) {
      await updateSession(activeSession.id, { status: 'abandoned' });
      await updateWorkout(id, { status: 'planned' });
      setActiveSession(null);
    }
    router.replace('/trainee');
  }

  if (!workout || !activeSession) return (
    <div className="flex justify-center pt-16">
      <span className="w-8 h-8 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" />
    </div>
  );

  const exercises = [...activeSession.exercises].sort((a, b) => a.order - b.order);
  const currentEx = exercises[currentExIdx];

  return (
    <div className="flex flex-col min-h-dvh bg-[#0F0F0F]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[#3A3A3C]">
        <button onClick={confirmExit} className="text-[#FF453A] text-sm font-semibold">End</button>
        <div className="flex-1 text-center">
          <p className="font-semibold text-white truncate">{workout.name}</p>
          <p className="text-xs text-[#8E8E93]">Exercise {currentExIdx + 1} of {exercises.length}</p>
        </div>
        <div className="w-10" />
      </div>

      {/* Progress bar */}
      <div className="flex gap-1 px-4 pt-3">
        {exercises.map((ex, i) => (
          <div
            key={ex.plannedExerciseId}
            className="flex-1 h-1 rounded-full transition-colors"
            style={{ backgroundColor: ex.completed ? '#00C853' : i === currentExIdx ? '#FF5A1F' : '#3A3A3C' }}
          />
        ))}
      </div>

      {/* Exercise tabs */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar">
        {exercises.map((ex, i) => (
          <button
            key={ex.plannedExerciseId}
            onClick={() => setCurrentExIdx(i)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs border transition cursor-pointer whitespace-nowrap ${
              ex.completed ? 'border-[#00C85344] bg-[#00C85322] text-[#00C853]' :
              i === currentExIdx ? 'border-[#FF5A1F] bg-[#FF5A1F22] text-[#FF5A1F] font-semibold' :
              'border-[#3A3A3C] text-[#8E8E93]'
            }`}
          >
            {ex.exerciseName}
          </button>
        ))}
      </div>

      {/* Sets */}
      <div className="flex-1 px-4 overflow-y-auto">
        <h2 className="text-2xl font-bold text-white mb-4">{currentEx.exerciseName}</h2>
        <div className="flex flex-col gap-3">
          {currentEx.sets.map((set, si) => (
            <SetRow
              key={set.setNumber}
              set={set}
              totalSets={currentEx.sets.length}
              onMinus={() => adjustWeight(currentExIdx, si, -2.5)}
              onPlus={() => adjustWeight(currentExIdx, si, 2.5)}
              onWeightChange={(v) => setWeight(currentExIdx, si, v)}
              onDone={() => markSetDone(currentExIdx, si)}
            />
          ))}
        </div>
      </div>

      {/* Difficulty modal */}
      {showDifficulty && (
        <Modal>
          <p className="text-xl font-bold text-white text-center mb-1">How hard was it?</p>
          <p className="text-[#8E8E93] text-sm text-center mb-6">{currentEx.exerciseName} — rate 1–10</p>
          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setDifficulty(n)}
                className={`h-14 rounded-xl border-2 font-bold text-lg transition cursor-pointer ${
                  n <= 3 ? 'border-[#00C853] text-[#00C853]' :
                  n >= 8 ? 'border-[#FF453A] text-[#FF453A]' :
                  'border-[#3A3A3C] text-white'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </Modal>
      )}

      {/* Feedback modal */}
      {showFeedback && (
        <Modal>
          <p className="text-xl font-bold text-white text-center mb-1">Workout complete! 🎉</p>
          <p className="text-[#8E8E93] text-sm text-center mb-4">Any notes for your trainer?</p>
          <textarea
            className="w-full bg-[#2C2C2E] rounded-xl p-4 text-white placeholder-[#48484A] text-sm resize-none focus:ring-2 focus:ring-[#FF5A1F]"
            rows={4}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="How did it feel? Any issues?"
          />
          <Button onClick={finishWorkout} loading={saving} className="mt-4">
            Finish & Save
          </Button>
        </Modal>
      )}
    </div>
  );
}

function SetRow({ set, totalSets, onMinus, onPlus, onWeightChange, onDone }: {
  set: SetLog;
  totalSets: number;
  onMinus: () => void;
  onPlus: () => void;
  onWeightChange: (v: string) => void;
  onDone: () => void;
}) {
  return (
    <div className={`flex items-center gap-3 bg-[#2C2C2E] rounded-2xl p-4 transition ${set.completed ? 'opacity-50' : ''}`}>
      {/* Set badge */}
      <div className="flex flex-col items-center w-10">
        <span className={`text-xl font-bold ${set.completed ? 'text-[#00C853]' : 'text-white'}`}>{set.setNumber}</span>
        <span className="text-[#8E8E93] text-xs">/ {totalSets}</span>
      </div>

      {/* Reps */}
      <div className="flex flex-col items-center w-12">
        <span className="text-2xl font-bold text-white">{set.targetReps}</span>
        <span className="text-[#8E8E93] text-xs">reps</span>
      </div>

      {/* Weight stepper */}
      <div className="flex-1 flex items-center justify-center gap-2">
        <button onClick={onMinus} disabled={set.completed} className="w-9 h-9 flex items-center justify-center text-2xl text-[#FF5A1F] disabled:text-[#48484A] cursor-pointer">−</button>
        <div className="flex flex-col items-center">
          <input
            className="w-16 bg-transparent text-center text-2xl font-bold text-white border-b-2 border-[#FF5A1F] focus:outline-none pb-0.5"
            value={set.weightKg}
            onChange={(e) => onWeightChange(e.target.value)}
            disabled={set.completed}
            inputMode="decimal"
          />
          <span className="text-[#8E8E93] text-xs mt-0.5">kg</span>
        </div>
        <button onClick={onPlus} disabled={set.completed} className="w-9 h-9 flex items-center justify-center text-2xl text-[#FF5A1F] disabled:text-[#48484A] cursor-pointer">+</button>
      </div>

      {/* Done */}
      {set.completed ? (
        <div className="w-16 flex items-center justify-center">
          <span className="text-[#00C853] text-2xl">✓</span>
        </div>
      ) : (
        <button onClick={onDone} className="w-16 h-10 bg-[#FF5A1F] rounded-xl text-white text-sm font-semibold active:opacity-75 cursor-pointer">
          Done
        </button>
      )}
    </div>
  );
}

function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-end z-[9999]">
      <div
        className="w-full max-w-[430px] mx-auto bg-[#1C1C1E] rounded-t-3xl p-6"
        style={{ paddingBottom: 'max(40px, calc(env(safe-area-inset-bottom) + 24px))' }}
      >
        {children}
      </div>
    </div>
  );
}
