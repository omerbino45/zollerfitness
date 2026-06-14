'use client';
import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuid } from 'uuid';
import { createWorkout } from '@/lib/workouts';
import { getCustomExercises, addCustomExercise } from '@/lib/exercises';
import { useUserStore } from '@/store/userStore';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EXERCISE_LIBRARY, type PlannedExercise, type Workout } from '@/types';

interface DraftSet { reps: string; weight: string }
interface DraftExercise { id: string; name: string; sets: DraftSet[] }

export default function CreateWorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: traineeId } = use(params);
  const router = useRouter();
  const user = useUserStore((s) => s.currentUser);

  const [workoutName, setWorkoutName] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [exercises, setExercises] = useState<DraftExercise[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [customExs, setCustomExs] = useState<string[]>([]);
  const [newEx, setNewEx] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    getCustomExercises(user.id).then((items) => setCustomExs(items.map((i) => i.name)));
  }, [user]);

  const allExercises = Array.from(new Set([...EXERCISE_LIBRARY, ...customExs])).sort();

  function addExercise(name: string) {
    setExercises((p) => [...p, { id: uuid(), name, sets: [{ reps: '10', weight: '20' }] }]);
    setShowPicker(false);
  }

  async function handleAddCustom() {
    const name = newEx.trim();
    if (!name || !user) return;
    await addCustomExercise({ id: uuid(), name, trainerId: user.id });
    setCustomExs((p) => [...p, name]);
    setNewEx('');
    addExercise(name);
  }

  function updateSet(exId: string, si: number, field: keyof DraftSet, val: string) {
    setExercises((p) => p.map((ex) => ex.id !== exId ? ex : { ...ex, sets: ex.sets.map((s, i) => i !== si ? s : { ...s, [field]: val }) }));
  }

  function addSet(exId: string) {
    setExercises((p) => p.map((ex) => ex.id !== exId ? ex : { ...ex, sets: [...ex.sets, { reps: '10', weight: '20' }] }));
  }

  function removeSet(exId: string, si: number) {
    setExercises((p) => p.map((ex) => ex.id !== exId ? ex : { ...ex, sets: ex.sets.filter((_, i) => i !== si) }));
  }

  async function handleSave() {
    setError('');
    if (!workoutName.trim()) return setError('Workout name required.');
    if (!exercises.length) return setError('Add at least one exercise.');

    setSaving(true);
    try {
      const planned: PlannedExercise[] = exercises.map((ex, order) => ({
        id: ex.id,
        exerciseName: ex.name,
        order,
        sets: ex.sets.map((s, si) => ({ setNumber: si + 1, targetReps: parseInt(s.reps) || 10, targetWeightKg: parseFloat(s.weight) || 0 })),
      }));
      const base = {
        id: uuid(),
        trainerId: user!.id,
        traineeId,
        name: workoutName.trim(),
        exercises: planned,
        createdAt: new Date().toISOString(),
        status: 'planned' as const,
      };
      const workout: Workout = scheduledDate ? { ...base, scheduledDate } : base;
      await createWorkout(workout);
      router.back();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <ScreenHeader
        title="New Workout"
        right={
          <button onClick={handleSave} disabled={saving} className="text-[#FF5A1F] font-semibold text-sm disabled:opacity-40 cursor-pointer">
            Save
          </button>
        }
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* Name */}
        <div>
          <label className="block text-xs text-[#8E8E93] uppercase tracking-widest mb-1">Workout name</label>
          <input
            className="w-full bg-[#2C2C2E] rounded-xl px-4 h-13 text-white placeholder-[#48484A] text-base focus:ring-2 focus:ring-[#FF5A1F] transition"
            value={workoutName} onChange={(e) => setWorkoutName(e.target.value)}
            placeholder="e.g. Push Day A"
          />
        </div>

        <div>
          <label className="block text-xs text-[#8E8E93] uppercase tracking-widest mb-1">Date (optional)</label>
          <input
            type="date"
            className="w-full bg-[#2C2C2E] rounded-xl px-4 h-13 text-white text-base focus:ring-2 focus:ring-[#FF5A1F] transition"
            value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)}
          />
        </div>

        {/* Exercises */}
        {exercises.map((ex) => (
          <Card key={ex.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-white">{ex.name}</p>
              <button onClick={() => setExercises((p) => p.filter((e) => e.id !== ex.id))} className="text-[#FF453A] text-lg cursor-pointer">✕</button>
            </div>
            {ex.sets.map((s, si) => (
              <div key={si} className="flex items-center gap-2">
                <span className="text-[#8E8E93] text-xs w-10">Set {si + 1}</span>
                <div className="flex-1">
                  <label className="text-[10px] text-[#8E8E93] uppercase">Reps</label>
                  <input
                    className="w-full bg-[#1C1C1E] rounded-lg px-2 h-10 text-white text-center focus:ring-1 focus:ring-[#FF5A1F]"
                    value={s.reps} onChange={(e) => updateSet(ex.id, si, 'reps', e.target.value)} inputMode="numeric"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] text-[#8E8E93] uppercase">kg</label>
                  <input
                    className="w-full bg-[#1C1C1E] rounded-lg px-2 h-10 text-white text-center focus:ring-1 focus:ring-[#FF5A1F]"
                    value={s.weight} onChange={(e) => updateSet(ex.id, si, 'weight', e.target.value)} inputMode="decimal"
                  />
                </div>
                {ex.sets.length > 1 && (
                  <button onClick={() => removeSet(ex.id, si)} className="text-[#48484A] mt-4 cursor-pointer">✕</button>
                )}
              </div>
            ))}
            <button onClick={() => addSet(ex.id)} className="text-[#FF5A1F] text-sm font-semibold text-center py-1 cursor-pointer">+ Add set</button>
          </Card>
        ))}

        <button
          onClick={() => setShowPicker(true)}
          className="w-full h-13 border-2 border-dashed border-[#FF5A1F] rounded-xl text-[#FF5A1F] font-semibold active:opacity-75 cursor-pointer"
        >
          + Add exercise
        </button>

        {error && <p className="text-[#FF453A] text-sm">{error}</p>}
        <Button onClick={handleSave} loading={saving}>Save workout</Button>
      </div>

      {/* Exercise picker */}
      {showPicker && (
        <div className="fixed inset-0 bg-black/80 flex items-end z-50">
          <div className="w-full max-w-[430px] mx-auto bg-[#1C1C1E] rounded-t-3xl flex flex-col" style={{ maxHeight: '75vh' }}>
            <div className="flex items-center justify-between p-4 border-b border-[#3A3A3C]">
              <p className="font-semibold text-white">Select Exercise</p>
              <button onClick={() => setShowPicker(false)} className="text-[#FF5A1F] cursor-pointer">Done</button>
            </div>
            <div className="flex gap-2 px-4 py-3 border-b border-[#3A3A3C]">
              <input
                className="flex-1 bg-[#2C2C2E] rounded-xl px-4 h-10 text-white placeholder-[#48484A] text-sm focus:ring-2 focus:ring-[#FF5A1F]"
                value={newEx} onChange={(e) => setNewEx(e.target.value)}
                placeholder="Add custom exercise..."
                onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
              />
              <button onClick={handleAddCustom} disabled={!newEx.trim()} className="px-4 h-10 border-2 border-[#FF5A1F] rounded-xl text-[#FF5A1F] text-sm font-semibold disabled:opacity-40 cursor-pointer">
                Add
              </button>
            </div>
            <div className="overflow-y-auto">
              {allExercises.map((name) => (
                <button
                  key={name}
                  onClick={() => addExercise(name)}
                  className="w-full text-left px-4 py-4 text-white border-b border-[#3A3A3C] active:bg-[#2C2C2E] transition cursor-pointer"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
