'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createUser, getUserById } from '@/lib/users';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/Button';
import { GOAL_LABELS, type Goal, type Trainer, type Trainee } from '@/types';

type Role = 'trainee' | 'trainer';

const ALL_GOALS = Object.entries(GOAL_LABELS) as [Goal, string][];

export default function NewUserPage() {
  const router = useRouter();
  const setCurrentUser = useUserStore((s) => s.setCurrentUser);

  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('trainee');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function toggleGoal(g: Goal) {
    setGoals((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g]));
  }

  async function handleCreate() {
    setError('');
    const trimmed = name.trim();
    if (!trimmed) return setError('Name is required.');
    const id = trimmed.toLowerCase().replace(/\s+/g, '_');

    if (role === 'trainee') {
      if (!age || !weight || !height) return setError('Fill in age, weight, and height.');
      if (!goals.length) return setError('Select at least one goal.');
    }

    setLoading(true);
    try {
      const existing = await getUserById(id);
      if (existing) return setError('That name is taken. Try another.');

      if (role === 'trainer') {
        const trainer: Trainer = { id, name: trimmed, role: 'trainer', traineeIds: [], createdAt: new Date().toISOString() };
        await createUser(trainer);
        setCurrentUser(trainer);
      } else {
        const trainee: Trainee = {
          id, name: trimmed, role: 'trainee',
          age: parseInt(age), weightKg: parseFloat(weight), heightCm: parseFloat(height),
          goals, createdAt: new Date().toISOString(),
        };
        await createUser(trainee);
        setCurrentUser(trainee);
      }
    } catch (e) {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col min-h-dvh px-4 pb-8">
      <div className="pt-6 pb-4">
        <button onClick={() => router.back()} className="text-[#FF5A1F] text-lg mb-4">‹ Back</button>
        <h1 className="text-3xl font-bold text-white">Create account</h1>
        <p className="text-[#8E8E93] text-sm mt-1">You'll be picked from the list next time.</p>
      </div>

      <div className="flex flex-col gap-4">
        {/* Name */}
        <div>
          <label className="block text-xs text-[#8E8E93] uppercase tracking-widest mb-1">Your name</label>
          <input
            className="w-full bg-[#2C2C2E] rounded-xl px-4 h-13 text-white placeholder-[#48484A] text-base focus:ring-2 focus:ring-[#FF5A1F] transition"
            value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            autoCapitalize="words"
          />
        </div>

        {/* Role */}
        <div>
          <label className="block text-xs text-[#8E8E93] uppercase tracking-widest mb-2">I am a...</label>
          <div className="flex gap-2">
            {(['trainee', 'trainer'] as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`flex-1 h-13 rounded-xl border-2 font-semibold transition cursor-pointer ${
                  role === r ? 'border-[#FF5A1F] bg-[#FF5A1F22] text-[#FF5A1F]' : 'border-[#3A3A3C] text-[#8E8E93]'
                }`}
              >
                {r === 'trainee' ? 'Trainee' : 'Trainer'}
              </button>
            ))}
          </div>
        </div>

        {/* Trainee-only fields */}
        {role === 'trainee' && (
          <>
            <div className="flex gap-3">
              {([['Age', age, setAge, 'number'], ['Weight (kg)', weight, setWeight, 'decimal'], ['Height (cm)', height, setHeight, 'decimal']] as [string, string, (v: string) => void, string][]).map(([label, val, setter, type]) => (
                <div key={label} className="flex-1">
                  <label className="block text-xs text-[#8E8E93] uppercase tracking-widest mb-1">{label}</label>
                  <input
                    className="w-full bg-[#2C2C2E] rounded-xl px-3 h-13 text-white text-center text-base focus:ring-2 focus:ring-[#FF5A1F] transition"
                    value={val} onChange={(e) => setter(e.target.value)}
                    inputMode={type === 'decimal' ? 'decimal' : 'numeric'}
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs text-[#8E8E93] uppercase tracking-widest mb-2">Goals (pick all that apply)</label>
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
          </>
        )}

        {error && <p className="text-[#FF453A] text-sm">{error}</p>}

        <Button onClick={handleCreate} loading={loading} className="mt-4">
          Create account
        </Button>
      </div>
    </div>
  );
}
