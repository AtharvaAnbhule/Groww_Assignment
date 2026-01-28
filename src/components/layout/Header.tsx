'use client';

import React from 'react';
import {
    TrendingUp,
    Plus,
    Download,
    Upload,
    Settings,
    ChevronDown,
    LayoutDashboard
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
    toggleSidebar,
    openAddWidgetModal,
    openExportModal,
    openImportModal,
    openDashboardSelector
} from '@/store';
import { Button } from '@/components/ui';
import ThemeToggle from './ThemeToggle';
import { RootState } from '@/store/store';

export default function Header() {
    const dispatch = useAppDispatch();
    const { currentDashboard } = useAppSelector((state: RootState) => state.dashboard);
    const { sidebarState } = useAppSelector((state: RootState) => state.ui);

    return (
        <header
            className="h-16 px-4 flex items-center justify-between border-b sticky top-0 z-40"
            style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)'
            }}
        >
            {/* Left section */}
            <div className="flex items-center gap-4">
                {/* Logo & Menu toggle */}
                <button
                    onClick={() => dispatch(toggleSidebar())}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-green to-accent-blue flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    {sidebarState === 'expanded' && (
                        <span className="text-lg font-bold bg-gradient-to-r from-accent-green to-accent-blue bg-clip-text text-transparent">
                            FinBoard
                        </span>
                    )}
                </button>

                {/* Dashboard selector */}
                <button
                    onClick={() => dispatch(openDashboardSelector())}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-dark-bg-hover transition-colors ml-4"
                    style={{ backgroundColor: 'var(--bg-card)' }}
                >
                    <LayoutDashboard className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                    <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {currentDashboard?.name || 'Select Dashboard'}
                    </span>
                    <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                </button>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-2">
                {/* Add Widget */}
                <Button
                    variant="primary"
                    size="sm"
                    onClick={() => dispatch(openAddWidgetModal())}
                    icon={<Plus className="w-4 h-4" />}
                >
                    Add Widget
                </Button>

                {/* Export */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => dispatch(openExportModal())}
                    icon={<Download className="w-4 h-4" />}
                    className="hidden sm:flex"
                >
                    Export
                </Button>

                {/* Import */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => dispatch(openImportModal())}
                    icon={<Upload className="w-4 h-4" />}
                    className="hidden sm:flex"
                >
                    Import
                </Button>

                {/* Divider */}
                <div className="w-px h-6 mx-2" style={{ backgroundColor: 'var(--border-color)' }} />

                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Settings */}
                <Button
                    variant="ghost"
                    size="sm"
                    className="p-2"
                >
                    <Settings className="w-5 h-5" />
                </Button>
            </div>
        </header>
    );
}
