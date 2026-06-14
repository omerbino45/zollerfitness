import React from 'react';

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-[#2C2C2E] rounded-2xl p-4 ${className}`}>
      {children}
    </div>
  );
}
