'use client';

import React, { useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleTheme, setTheme } from '@/store';
import { Button } from '@/components/ui';

export default function ThemeToggle() {
    const dispatch = useAppDispatch();
    const { theme } = useAppSelector((state) => state.ui);

    // Initialize theme from localStorage on mount
    useEffect(() => {
        const savedTheme = localStorage.getItem('finboard-theme') as 'dark' | 'light' | null;
        if (savedTheme) {
            dispatch(setTheme(savedTheme));
        } else {
            // Default to dark theme
            dispatch(setTheme('dark'));
        }
    }, [dispatch]);

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch(toggleTheme())}
            className="p-2"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            {theme === 'dark' ? (
                <Sun className="w-5 h-5" style={{ color: 'var(--accent-orange)' }} />
            ) : (
                <Moon className="w-5 h-5" style={{ color: 'var(--accent-purple)' }} />
            )}
        </Button>
    );
}
