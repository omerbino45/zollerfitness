'use client';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/Button';
import type { Trainer } from '@/types';

export default function TrainerProfilePage() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useUserStore();
  const trainer = currentUser as Trainer;

  return (
    <div className="px-4 pt-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-[#FF5A1F22] flex items-center justify-center">
          <span className="text-[#FF5A1F] text-3xl font-bold">{trainer?.name?.charAt(0).toUpperCase()}</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{trainer?.name}</h1>
          <p className="text-[#8E8E93] text-sm">Trainer · {trainer?.traineeIds?.length ?? 0} trainee{trainer?.traineeIds?.length !== 1 ? 's' : ''}</p>
        </div>
      </div>
      <Button variant="ghost" onClick={() => { setCurrentUser(null); router.replace('/'); }}>
        Log out
      </Button>
    </div>
  );
}
