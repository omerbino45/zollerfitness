import { AuthGuard } from '@/components/AuthGuard';
import { BottomNav } from '@/components/BottomNav';

const TABS = [
  { href: '/trainer', label: 'Dashboard', icon: '📊' },
  { href: '/trainer/profile', label: 'Profile', icon: '👤' },
];

export default function TrainerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard role="trainer">
      <div className="pb-20">
        {children}
      </div>
      <BottomNav tabs={TABS} />
    </AuthGuard>
  );
}
