'use client';

import React, { useState, useRef } from 'react';
import { GripVertical, Settings, Trash2, RefreshCw, Eye, EyeOff, MoreVertical } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { deleteWidget, openConfigPanel, updateWidget, fetchWidgetData } from '@/store';
import { Widget, WidgetType } from '@/types';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

interface WidgetWrapperProps {
    widget: Widget;
    children: React.ReactNode;
    isLoading?: boolean;
    error?: string | null;
    onRefresh?: () => void;
}

const widgetTypeLabels: Record<WidgetType, string> = {
    CHART_LINE: 'Line Chart',
    CHART_CANDLESTICK: 'Candlestick',
    CHART_AREA: 'Area Chart',
    TABLE: 'Data Table',
    FINANCE_CARD: 'Finance Card',
    WATCHLIST: 'Watchlist',
    MARKET_GAINERS: 'Top Gainers',
    MARKET_LOSERS: 'Top Losers',
    PERFORMANCE_METRICS: 'Performance',
    NEWS_FEED: 'News Feed',
    PORTFOLIO_SUMMARY: 'Portfolio',
};

export default function WidgetWrapper({
    widget,
    children,
    isLoading = false,
    error = null,
    onRefresh,
}: WidgetWrapperProps) {
    const dispatch = useAppDispatch();
    const [showMenu, setShowMenu] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const handleDelete = async () => {
        if (confirm('Are you sure you want to delete this widget?')) {
            await dispatch(deleteWidget(widget.id));
        }
        setShowMenu(false);
    };

    const handleToggleVisibility = async () => {
        await dispatch(
            updateWidget({
                id: widget.id,
                data: { isVisible: !widget.isVisible },
            })
        );
        setShowMenu(false);
    };

    const handleRefresh = () => {
        if (onRefresh) {
            onRefresh();
        } else {
            dispatch(
                fetchWidgetData({
                    widgetId: widget.id,
                    apiConfig: widget.apiConfig,
                })
            );
        }
        setShowMenu(false);
    };

    return (
        <div
            className="card h-full flex flex-col overflow-hidden group"
            style={{ backgroundColor: 'var(--bg-card)' }}
        >
            {/* Header */}
            <div
                className="flex items-center justify-between px-4 py-3 border-b"
                style={{ borderColor: 'var(--border-color)' }}
            >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                    {/* Drag handle */}
                    <div
                        className="cursor-grab opacity-0 group-hover:opacity-100 transition-opacity drag-handle"
                        title="Drag to reorder"
                    >
                        <GripVertical className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                    </div>

                    {/* Title */}
                    <div className="flex-1 min-w-0">
                        <h3
                            className="text-sm font-medium truncate"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            {widget.title}
                        </h3>
                        <span
                            className="text-xs"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            {widgetTypeLabels[widget.type]}
                        </span>
                    </div>

                    {/* Loading indicator */}
                    {isLoading && (
                        <RefreshCw
                            className="w-4 h-4 animate-spin"
                            style={{ color: 'var(--accent-blue)' }}
                        />
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-1.5"
                        onClick={handleRefresh}
                        title="Refresh data"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-1.5"
                        onClick={() => dispatch(openConfigPanel(widget.id))}
                        title="Configure widget"
                    >
                        <Settings className="w-4 h-4" />
                    </Button>

                    {/* More menu */}
                    <div className="relative" ref={menuRef}>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="p-1.5"
                            onClick={() => setShowMenu(!showMenu)}
                        >
                            <MoreVertical className="w-4 h-4" />
                        </Button>

                        {showMenu && (
                            <div
                                className="absolute right-0 top-full mt-1 min-w-[140px] rounded-lg shadow-lg border z-50 py-1"
                                style={{
                                    backgroundColor: 'var(--bg-card)',
                                    borderColor: 'var(--border-color)'
                                }}
                            >
                                <button
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-dark-bg-hover"
                                    style={{ color: 'var(--text-secondary)' }}
                                    onClick={handleToggleVisibility}
                                >
                                    {widget.isVisible ? (
                                        <>
                                            <EyeOff className="w-4 h-4" />
                                            Hide
                                        </>
                                    ) : (
                                        <>
                                            <Eye className="w-4 h-4" />
                                            Show
                                        </>
                                    )}
                                </button>
                                <button
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-dark-bg-hover"
                                    style={{ color: 'var(--accent-red)' }}
                                    onClick={handleDelete}
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-4 overflow-auto">
                {error ? (
                    <WidgetError
                        error={error}
                        onRetry={handleRefresh}
                    />
                ) : (
                    children
                )}
            </div>
        </div>
    );
}

// Error state component
function WidgetError({ error, onRetry }: { error: string; onRetry: () => void }) {
    return (
        <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div
                className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
                style={{ backgroundColor: 'rgba(255, 71, 87, 0.1)' }}
            >
                <span className="text-2xl">⚠️</span>
            </div>
            <p
                className="text-sm font-medium mb-1"
                style={{ color: 'var(--text-primary)' }}
            >
                Failed to load data
            </p>
            <p
                className="text-xs mb-4 max-w-[200px]"
                style={{ color: 'var(--text-muted)' }}
            >
                {error}
            </p>
            <Button
                variant="secondary"
                size="sm"
                onClick={onRetry}
                icon={<RefreshCw className="w-3 h-3" />}
            >
                Retry
            </Button>
        </div>
    );
}

// Empty state component
export function WidgetEmptyState({
    title = 'No data available',
    description = 'Configure this widget to display data',
    actionLabel = 'Configure',
    onAction
}: {
    title?: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}) {
    return (
        <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div
                className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
                style={{ backgroundColor: 'var(--bg-hover)' }}
            >
                <span className="text-2xl">📊</span>
            </div>
            <p
                className="text-sm font-medium mb-1"
                style={{ color: 'var(--text-primary)' }}
            >
                {title}
            </p>
            <p
                className="text-xs mb-4"
                style={{ color: 'var(--text-muted)' }}
            >
                {description}
            </p>
            {onAction && (
                <Button
                    variant="primary"
                    size="sm"
                    onClick={onAction}
                    icon={<Settings className="w-3 h-3" />}
                >
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
