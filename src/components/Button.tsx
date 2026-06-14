'use client';
import React from 'react';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
}

const variantClass = {
  primary: 'bg-[#FF5A1F] text-white',
  secondary: 'bg-[#2C2C2E] text-white',
  ghost: 'text-[#FF5A1F]',
  danger: 'bg-[#FF453A] text-white',
};

export function Button({ variant = 'primary', loading, disabled, children, className = '', ...rest }: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`w-full h-13 rounded-xl font-semibold text-base flex items-center justify-center transition active:opacity-75 disabled:opacity-40 cursor-pointer ${variantClass[variant]} ${className}`}
    >
      {loading ? (
        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : children}
    </button>
  );
}
