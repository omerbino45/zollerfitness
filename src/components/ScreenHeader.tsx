'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, onBack, right }: Props) {
  const router = useRouter();
  const handleBack = onBack ?? (() => router.back());

  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-[#3A3A3C] bg-[#0F0F0F]">
      <button
        onClick={handleBack}
        className="text-[#FF5A1F] text-3xl leading-none w-9 flex items-center justify-center active:opacity-70"
        aria-label="Go back"
      >
        ‹
      </button>
      <div className="flex-1 text-center">
        <p className="font-semibold text-base text-white truncate">{title}</p>
        {subtitle && <p className="text-xs text-[#8E8E93] mt-0.5">{subtitle}</p>}
      </div>
      <div className="w-9 flex justify-end">{right}</div>
    </div>
  );
}
