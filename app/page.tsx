'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAllUsers } from '@/lib/users';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/Button';
import type { AppUser } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useUserStore();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    if (currentUser) {
      router.replace(currentUser.role === 'trainer' ? '/trainer' : '/trainee');
    }
  }, [mounted, currentUser, router]);

  useEffect(() => {
    getAllUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  }, []);

  async function handleSelect(user: AppUser) {
    setSelecting(user.id);
    setCurrentUser(user);
  }

  return (
    <div className="flex flex-col min-h-dvh px-4 pb-8">
      {/* Hero */}
      <div className="pt-16 pb-10">
        <h1 className="text-5xl font-bold text-white leading-tight">Zoller</h1>
        <h1 className="text-5xl font-bold text-[#FF5A1F] leading-tight">Fitness</h1>
        <p className="text-[#8E8E93] mt-2 text-sm">Train smart. Track everything.</p>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <span className="w-8 h-8 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          {users.length > 0 && (
            <>
              <p className="text-xs text-[#8E8E93] uppercase tracking-widest mb-3">Who are you?</p>
              <div className="flex flex-col gap-2 mb-6">
                {users.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleSelect(user)}
                    disabled={!!selecting}
                    className="flex items-center gap-4 bg-[#2C2C2E] rounded-2xl p-4 active:opacity-75 transition text-left cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#FF5A1F22] flex items-center justify-center shrink-0">
                      <span className="text-[#FF5A1F] text-xl font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white">{user.name}</p>
                      <p className="text-xs text-[#8E8E93] mt-0.5">
                        {user.role === 'trainer' ? 'Trainer' : 'Trainee'}
                      </p>
                    </div>
                    {selecting === user.id ? (
                      <span className="w-5 h-5 border-2 border-[#3A3A3C] border-t-[#FF5A1F] rounded-full animate-spin" />
                    ) : (
                      <span className="text-[#8E8E93] text-2xl">›</span>
                    )}
                  </button>
                ))}
              </div>
            </>
          )}

          <Button variant="secondary" onClick={() => router.push('/new-user')}>
            + New User
          </Button>
        </div>
      )}
    </div>
  );
}
