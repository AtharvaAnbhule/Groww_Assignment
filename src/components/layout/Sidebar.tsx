'use client';

import React from 'react';
import Link from 'next/link';
import {
    LayoutDashboard,
    LineChart,
    Table2,
    CreditCard,
    ListOrdered,
    TrendingUp,
    TrendingDown,
    Activity,
    Newspaper,
    Briefcase,
    FileJson,
    Sparkles
} from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { cn } from '@/lib/utils';
import { RootState } from '@/store/store';

const menuItems = [
    {
        group: 'Dashboard',
        items: [
            { icon: LayoutDashboard, label: 'Overview', href: '/dashboard' },
        ],
    },
    {
        group: 'Widgets',
        items: [
            { icon: LineChart, label: 'Charts', href: '#', badge: 'Line, Area' },
            { icon: CreditCard, label: 'Finance Cards', href: '#' },
            { icon: Table2, label: 'Tables', href: '#' },
            { icon: ListOrdered, label: 'Watchlists', href: '#' },
            { icon: TrendingUp, label: 'Gainers', href: '#' },
            { icon: TrendingDown, label: 'Losers', href: '#' },
            { icon: Activity, label: 'Performance', href: '#' },
            { icon: Newspaper, label: 'News Feed', href: '#' },
            { icon: Briefcase, label: 'Portfolio', href: '#' },
        ],
    },
    {
        group: 'Tools',
        items: [
            { icon: FileJson, label: 'JSON Explorer', href: '#' },
            { icon: Sparkles, label: 'Templates', href: '#' },
        ],
    },
];

export default function Sidebar() {
    const { sidebarState } = useAppSelector((state: RootState) => state.ui);
    const isExpanded = sidebarState === 'expanded';

    return (
        <aside
            className={cn(
                'h-[calc(100vh-4rem)] border-r transition-all duration-300 overflow-hidden',
                isExpanded ? 'w-56' : 'w-16'
            )}
            style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)'
            }}
        >
            <nav className="p-2 space-y-4 h-full overflow-y-auto">
                {menuItems.map((group) => (
                    <div key={group.group}>
                        {/* Group label */}
                        {isExpanded && (
                            <div
                                className="px-3 py-2 text-xs font-semibold uppercase tracking-wider"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                {group.group}
                            </div>
                        )}

                        {/* Items */}
                        <ul className="space-y-1">
                            {group.items.map((item) => (
                                <li key={item.label}>
                                    <Link
                                        href={item.href}
                                        className={cn(
                                            'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                                            'hover:bg-dark-bg-hover group'
                                        )}
                                        style={{ color: 'var(--text-secondary)' }}
                                    >
                                        <item.icon className="w-5 h-5 flex-shrink-0 group-hover:text-accent-blue transition-colors" />
                                        {isExpanded && (
                                            <>
                                                <span className="text-sm group-hover:text-white transition-colors">
                                                    {item.label}
                                                </span>
                                                {item.badge && (
                                                    <span
                                                        className="ml-auto text-xs px-1.5 py-0.5 rounded"
                                                        style={{
                                                            backgroundColor: 'var(--bg-card)',
                                                            color: 'var(--text-muted)'
                                                        }}
                                                    >
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </>
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>
        </aside>
    );
}
