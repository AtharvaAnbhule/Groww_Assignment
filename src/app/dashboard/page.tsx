'use client';

import React, { useEffect, useState } from 'react';
import { Plus, LayoutTemplate } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchDashboards, createDashboard, openAddWidgetModal } from '@/store';
import { Header, Sidebar } from '@/components/layout';
import {
    DashboardGrid,
    AddWidgetModal,
    DashboardSelector,
    ExportModal,
    ImportModal,
    WidgetConfigModal
} from '@/components/dashboard';
import { Button, Skeleton } from '@/components/ui';
import { RootState } from '@/store/store';

const DEMO_USER_ID = 'demo-user-001';

export default function DashboardPage() {
    const dispatch = useAppDispatch();
    const { dashboards, currentDashboard, loading: dashboardLoading } = useAppSelector(
        (state: RootState) => state.dashboard
    );

    const [initialized, setInitialized] = useState(false);

    // Fetch dashboards on mount
    useEffect(() => {
        const init = async () => {
            try {
                await dispatch(fetchDashboards(DEMO_USER_ID)).unwrap();
            } catch (error) {
                console.error('Failed to fetch dashboards:', error);
            }
            setInitialized(true);
        };
        init();
    }, [dispatch]);

    // Create default dashboard if none exist anywhere (API or local)
    useEffect(() => {
        if (initialized && dashboards.length === 0 && !dashboardLoading) {
            console.log('[Dashboard] No dashboards found, creating default...');
            dispatch(
                createDashboard({
                    userId: DEMO_USER_ID,
                    data: {
                        name: 'My Dashboard',
                        description: 'Your personal finance dashboard',
                        isDefault: true,
                    },
                })
            );
        }
    }, [initialized, dashboards.length, dashboardLoading, dispatch]);

    // Get widgets for current dashboard
    const currentWidgets = currentDashboard?.widgets || [];

    const isLoading = !initialized || dashboardLoading;

    return (
        <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
            {/* Header */}
            <Header />

            {/* Main layout */}
            <div className="flex">
                {/* Sidebar */}
                <Sidebar />

                {/* Main content */}
                <main
                    className="flex-1 min-h-[calc(100vh-4rem)] transition-all"
                    style={{ backgroundColor: 'var(--bg-primary)' }}
                >
                    {isLoading ? (
                        <LoadingState />
                    ) : currentWidgets.length === 0 ? (
                        <EmptyState />
                    ) : (
                        <DashboardGrid widgets={currentWidgets} />
                    )}
                </main>
            </div>

            {/* Modals */}
            <AddWidgetModal />
            <DashboardSelector />
            <ExportModal />
            <ImportModal />
            <WidgetConfigModal />
        </div>
    );
}

function LoadingState() {
    return (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                    key={i}
                    className="card"
                    style={{ backgroundColor: 'var(--bg-card)', height: 250 }}
                >
                    <div className="p-4 space-y-4">
                        <div className="flex justify-between">
                            <Skeleton width={120} height={20} />
                            <Skeleton width={60} height={20} />
                        </div>
                        <Skeleton height={160} className="w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function EmptyState() {
    const dispatch = useAppDispatch();

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
            <div className="text-center max-w-md mx-auto px-4">
                <div
                    className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                >
                    <LayoutTemplate
                        className="w-10 h-10"
                        style={{ color: 'var(--accent-blue)' }}
                    />
                </div>

                <h2
                    className="text-2xl font-bold mb-3"
                    style={{ color: 'var(--text-primary)' }}
                >
                    Your dashboard is empty
                </h2>

                <p
                    className="mb-8"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    Start building your personalized finance dashboard by adding widgets.
                    Track stocks, crypto, and more with real-time data.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                        variant="primary"
                        size="lg"
                        onClick={() => dispatch(openAddWidgetModal())}
                        icon={<Plus className="w-5 h-5" />}
                    >
                        Add Your First Widget
                    </Button>
                </div>

                <div
                    className="mt-8 pt-8 border-t"
                    style={{ borderColor: 'var(--border-color)' }}
                >
                    <p
                        className="text-sm mb-4"
                        style={{ color: 'var(--text-muted)' }}
                    >
                        Quick start with popular widgets:
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                        {['📈 Line Chart', '💳 Finance Card', '👀 Watchlist', '📋 Data Table'].map(
                            (widget) => (
                                <span
                                    key={widget}
                                    className="px-3 py-1.5 rounded-full text-sm"
                                    style={{
                                        backgroundColor: 'var(--bg-card)',
                                        color: 'var(--text-secondary)'
                                    }}
                                >
                                    {widget}
                                </span>
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
