'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateTrainee } from '@/lib/users';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/Button';
import { GOAL_LABELS, type Goal, type Trainee } from '@/types';

const ALL_GOALS = Object.entries(GOAL_LABELS) as [Goal, string][];

export default function TraineeProfilePage() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useUserStore();
  const trainee = currentUser as Trainee;

  const [age, setAge] = useState(String(trainee?.age ?? ''));
  const [weight, setWeight] = useState(String(trainee?.weightKg ?? ''));
  const [height, setHeight] = useState(String(trainee?.heightCm ?? ''));
  const [goals, setGoals] = useState<Goal[]>(trainee?.goals ?? []);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleGoal(g: Goal) {
    setGoals((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g]));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const updates = {
        weightKg: parseFloat(weight) || trainee.weightKg,
        heightCm: parseFloat(height) || trainee.heightCm,
        age: parseInt(age) || trainee.age,
        goals,
      };
      await updateTrainee(trainee.id, updates);
      setCurrentUser({ ...trainee, ...updates });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="px-4 pt-6 pb-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-[#FF5A1F22] flex items-center justify-center">
          <span className="text-[#FF5A1F] text-3xl font-bold">{trainee?.name?.charAt(0).toUpperCase()}</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{trainee?.name}</h1>
          <p className="text-[#8E8E93] text-sm">Trainee</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex gap-3">
          {([['Age', age, setAge], ['Weight (kg)', weight, setWeight], ['Height (cm)', height, setHeight]] as [string, string, (v: string) => void][]).map(([label, val, setter]) => (
            <div key={label} className="flex-1">
              <label className="block text-xs text-[#8E8E93] uppercase tracking-widest mb-1">{label}</label>
              <input
                className="w-full bg-[#2C2C2E] rounded-xl px-2 h-13 text-white text-center text-base focus:ring-2 focus:ring-[#FF5A1F] transition"
                value={val} onChange={(e) => setter(e.target.value)}
                inputMode="decimal"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs text-[#8E8E93] uppercase tracking-widest mb-2">Goals</label>
          <div className="flex flex-wrap gap-2">
            {ALL_GOALS.map(([key, label]) => (
              <button
                key={key}
                onClick={() => toggleGoal(key)}
                className={`px-4 py-2 rounded-full border-2 text-sm transition cursor-pointer ${
                  goals.includes(key) ? 'border-[#FF5A1F] bg-[#FF5A1F22] text-[#FF5A1F] font-semibold' : 'border-[#3A3A3C] text-[#8E8E93]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Button onClick={handleSave} loading={saving} className="mt-2">
          {saved ? 'Saved ✓' : 'Save changes'}
        </Button>

        <Button variant="ghost" onClick={() => { setCurrentUser(null); router.replace('/'); }}>
          Log out
        </Button>
      </div>
    </div>
  );
}
