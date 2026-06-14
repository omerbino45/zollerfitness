'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '../store/userStore';

export function AuthGuard({ children, role }: { children: React.ReactNode; role?: 'trainer' | 'trainee' }) {
  const router = useRouter();
  const user = useUserStore((s) => s.currentUser);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!user) {
      router.replace('/');
      return;
    }
    if (role && user.role !== role) {
      router.replace(user.role === 'trainer' ? '/trainer' : '/trainee');
    }
  }, [mounted, user, role, router]);

  if (!mounted) return null;
  if (!user) return null;
  if (role && user.role !== role) return null;
  return <>{children}</>;
}
