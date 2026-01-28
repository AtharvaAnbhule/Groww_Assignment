'use client';

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, hint, icon, iconPosition = 'left', className, id, ...props }, ref) => {
        const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {label}
                    </label>
                )}
                <div className="relative">
                    {icon && iconPosition === 'left' && (
                        <div
                            className="absolute left-3 top-1/2 -translate-y-1/2"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            {icon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        id={inputId}
                        className={cn(
                            'w-full px-3 py-2 text-sm rounded-lg border transition-colors',
                            'focus:outline-none focus:ring-2 focus:ring-offset-0',
                            icon && iconPosition === 'left' && 'pl-10',
                            icon && iconPosition === 'right' && 'pr-10',
                            error
                                ? 'border-accent-red focus:ring-accent-red/20'
                                : 'border-dark-border focus:ring-accent-blue/20 focus:border-accent-blue',
                            className
                        )}
                        style={{
                            backgroundColor: 'var(--bg-secondary)',
                            color: 'var(--text-primary)',
                            borderColor: error ? 'var(--accent-red)' : 'var(--border-color)',
                        }}
                        {...props}
                    />
                    {icon && iconPosition === 'right' && (
                        <div
                            className="absolute right-3 top-1/2 -translate-y-1/2"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            {icon}
                        </div>
                    )}
                </div>
                {hint && !error && (
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        {hint}
                    </p>
                )}
                {error && (
                    <p className="text-xs mt-1" style={{ color: 'var(--accent-red)' }}>
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    options: Array<{ value: string; label: string }>;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    ({ label, error, options, className, id, ...props }, ref) => {
        const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;

        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={selectId}
                        className="block text-sm font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {label}
                    </label>
                )}
                <select
                    ref={ref}
                    id={selectId}
                    className={cn(
                        'w-full px-3 py-2 text-sm rounded-lg border transition-colors',
                        'focus:outline-none focus:ring-2 focus:ring-offset-0 focus:ring-accent-blue/20 focus:border-accent-blue',
                        'appearance-none cursor-pointer',
                        className
                    )}
                    style={{
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        borderColor: error ? 'var(--accent-red)' : 'var(--border-color)',
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238b8b9a'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 0.75rem center',
                        backgroundSize: '1rem',
                        paddingRight: '2.5rem',
                    }}
                    {...props}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                {error && (
                    <p className="text-xs mt-1" style={{ color: 'var(--accent-red)' }}>
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

Select.displayName = 'Select';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
    ({ label, error, className, id, ...props }, ref) => {
        const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;

        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={textareaId}
                        className="block text-sm font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    id={textareaId}
                    className={cn(
                        'w-full px-3 py-2 text-sm rounded-lg border transition-colors resize-none',
                        'focus:outline-none focus:ring-2 focus:ring-offset-0 focus:ring-accent-blue/20 focus:border-accent-blue',
                        className
                    )}
                    style={{
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        borderColor: error ? 'var(--accent-red)' : 'var(--border-color)',
                    }}
                    {...props}
                />
                {error && (
                    <p className="text-xs mt-1" style={{ color: 'var(--accent-red)' }}>
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

TextArea.displayName = 'TextArea';
