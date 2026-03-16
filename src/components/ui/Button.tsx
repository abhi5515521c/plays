'use client';
import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const base = 'btn-press font-semibold rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-gradient-to-r from-[#FF6B35] to-[#F7C948] text-white shadow-lg shadow-orange-900/40 hover:shadow-orange-700/60 hover:scale-[1.02] active:scale-95',
    secondary: 'bg-white/10 text-white border border-white/20 hover:bg-white/15 hover:border-white/30',
    ghost: 'bg-transparent text-[#F7C948] hover:bg-white/5',
    danger: 'bg-gradient-to-r from-red-600 to-rose-500 text-white shadow-lg shadow-red-900/40',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="dot-pulse flex gap-1">
          <span />
          <span />
          <span />
        </span>
      ) : children}
    </button>
  );
}
