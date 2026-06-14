'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAllUsers, linkTraineeToTrainer } from '@/lib/users';
import { useUserStore } from '@/store/userStore';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Card } from '@/components/Card';
import type { Trainee, Trainer } from '@/types';

export default function AddTraineePage() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useUserStore();
  const trainer = currentUser as Trainer;
  const [trainees, setTrainees] = useState<Trainee[]>([]);
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState<string | null>(null);

  useEffect(() => {
    getAllUsers().then((users) => {
      setTrainees(users.filter((u): u is Trainee => u.role === 'trainee' && !(trainer?.traineeIds ?? []).includes(u.id)));
      setLoading(false);
    });
  }, []);

  async function handleLink(t: Trainee) {
    setLinking(t.id);
    try {
      await linkTraineeToTrainer(t.id, trainer.id);
      setCurrentUser({ ...trainer, traineeIds: [...(trainer.traineeIds ?? []), t.id] });
      router.back();
    } finally {
      setLinking(null);
    }
  }

  return (
    <div>
      <ScreenHeader title="Add Trainee" />
      <div className="px-4 py-4">
        {loading ? (
          <div className="flex justify-center pt-8">
            <span className="w-8 h-8 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" />
          </div>
        ) : trainees.length === 0 ? (
          <p className="text-center text-[#8E8E93] pt-8">No available trainees.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {trainees.map((t) => (
              <Card key={t.id} className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-[#FF5A1F22] flex items-center justify-center shrink-0">
                  <span className="text-[#FF5A1F] text-xl font-bold">{t.name.charAt(0).toUpperCase()}</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-[#8E8E93]">{t.weightKg}kg · {t.heightCm}cm · {t.age}y</p>
                </div>
                <button
                  onClick={() => handleLink(t)}
                  disabled={linking === t.id}
                  className="px-4 py-2 border-2 border-[#FF5A1F] rounded-xl text-[#FF5A1F] text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {linking === t.id ? '...' : 'Add'}
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
