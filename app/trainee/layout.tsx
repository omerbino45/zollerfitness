import { AuthGuard } from '@/components/AuthGuard';
import { BottomNav } from '@/components/BottomNav';

const TABS = [
  { href: '/trainee', label: 'Workouts', icon: '🏋️' },
  { href: '/trainee/profile', label: 'Profile', icon: '👤' },
];

export default function TraineeLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard role="trainee">
      <div className="pb-20">
        {children}
      </div>
      <BottomNav tabs={TABS} />
    </AuthGuard>
  );
}
