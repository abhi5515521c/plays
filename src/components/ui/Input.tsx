'use client';
import React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, icon, className, id, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[#F7C948] mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F7C948]/60">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={cn(
            'w-full bg-white/8 border border-[#F7C948]/20 rounded-xl px-4 py-3 text-white placeholder:text-white/30',
            'focus:outline-none focus:border-[#FF6B35] focus:bg-white/10 focus:ring-1 focus:ring-[#FF6B35]/40',
            'transition-all duration-200 text-base',
            icon ? 'pl-10' : '',
            error ? 'border-red-400 focus:border-red-400 focus:ring-red-400/40' : '',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  );
}
