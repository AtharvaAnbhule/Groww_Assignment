'use client';

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { Widget, StockQuote } from '@/types';
import WidgetWrapper, { WidgetEmptyState } from './WidgetWrapper';
import { SkeletonFinanceCard } from '@/components/ui';
import { formatCurrency, formatPercentage, getChangeColor, cn } from '@/lib/utils';

interface FinanceCardProps {
    widget: Widget;
    data?: StockQuote | null;
    isLoading?: boolean;
    error?: string | null;
    onRefresh?: () => void;
    sparklineData?: number[];
}

export default function FinanceCard({
    widget,
    data,
    isLoading = false,
    error = null,
    onRefresh,
    sparklineData = [],
}: FinanceCardProps) {
    const { displayConfig } = widget;
    const showSparkline = displayConfig?.showSparkline ?? true;
    const showChange = displayConfig?.showChange ?? true;
    const showVolume = displayConfig?.showVolume ?? false;
    const compactMode = displayConfig?.compactMode ?? false;

    if (isLoading) {
        return (
            <WidgetWrapper widget={widget} isLoading={isLoading}>
                <SkeletonFinanceCard />
            </WidgetWrapper>
        );
    }

    if (!data) {
        return (
            <WidgetWrapper widget={widget}>
                <WidgetEmptyState
                    title="No data"
                    description="Configure a stock symbol"
                />
            </WidgetWrapper>
        );
    }

    const isPositive = data.change >= 0;
    const isNeutral = data.change === 0;
    const changeColor = getChangeColor(data.change);
    const TrendIcon = isNeutral ? Minus : isPositive ? TrendingUp : TrendingDown;

    // Prepare sparkline data
    const sparkline = sparklineData.length > 0
        ? sparklineData.map((value, index) => ({ value, index }))
        : [];

    return (
        <WidgetWrapper
            widget={widget}
            isLoading={isLoading}
            error={error}
            onRefresh={onRefresh}
        >
            <div className={cn('h-full flex flex-col', compactMode ? 'gap-2' : 'gap-3')}>
                {/* Symbol & Name */}
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                        style={{
                            backgroundColor: isPositive ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 71, 87, 0.1)',
                            color: changeColor
                        }}
                    >
                        {data.symbol.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4
                            className="font-semibold text-sm truncate"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            {data.symbol}
                        </h4>
                        {data.name && (
                            <p
                                className="text-xs truncate"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                {data.name}
                            </p>
                        )}
                    </div>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-3">
                    <span
                        className={cn('font-bold', compactMode ? 'text-xl' : 'text-2xl')}
                        style={{ color: 'var(--text-primary)' }}
                    >
                        {formatCurrency(data.price)}
                    </span>
                    {showChange && (
                        <div
                            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{
                                backgroundColor: isPositive ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 71, 87, 0.1)',
                                color: changeColor
                            }}
                        >
                            <TrendIcon className="w-3 h-3" />
                            {formatPercentage(data.changePercent)}
                        </div>
                    )}
                </div>

                {/* Sparkline */}
                {showSparkline && sparkline.length > 0 && (
                    <div className="flex-1 min-h-[40px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={sparkline}>
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke={changeColor}
                                    strokeWidth={1.5}
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Stats row */}
                <div
                    className="flex items-center justify-between text-xs pt-2 border-t"
                    style={{
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-muted)'
                    }}
                >
                    <div className="flex gap-4">
                        <div>
                            <span className="opacity-70">Open:</span>{' '}
                            <span style={{ color: 'var(--text-secondary)' }}>
                                {formatCurrency(data.open)}
                            </span>
                        </div>
                        <div>
                            <span className="opacity-70">High:</span>{' '}
                            <span style={{ color: 'var(--text-secondary)' }}>
                                {formatCurrency(data.high)}
                            </span>
                        </div>
                    </div>
                    {showVolume && data.volume > 0 && (
                        <div>
                            <span className="opacity-70">Vol:</span>{' '}
                            <span style={{ color: 'var(--text-secondary)' }}>
                                {(data.volume / 1000000).toFixed(1)}M
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </WidgetWrapper>
    );
}

// Compact version for watchlists
export function FinanceCardCompact({
    data,
    onClick
}: {
    data: StockQuote;
    onClick?: () => void
}) {
    const isPositive = data.change >= 0;
    const changeColor = getChangeColor(data.change);

    return (
        <button
            onClick={onClick}
            className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-dark-bg-hover transition-colors text-left"
        >
            <div className="flex items-center gap-3">
                <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs"
                    style={{
                        backgroundColor: isPositive ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 71, 87, 0.1)',
                        color: changeColor
                    }}
                >
                    {data.symbol.slice(0, 2)}
                </div>
                <div>
                    <span
                        className="font-medium text-sm"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        {data.symbol}
                    </span>
                </div>
            </div>
            <div className="text-right">
                <div
                    className="font-semibold text-sm"
                    style={{ color: 'var(--text-primary)' }}
                >
                    {formatCurrency(data.price)}
                </div>
                <div
                    className="text-xs"
                    style={{ color: changeColor }}
                >
                    {formatPercentage(data.changePercent)}
                </div>
            </div>
        </button>
    );
}
