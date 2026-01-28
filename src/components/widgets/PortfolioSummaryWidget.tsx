'use client';

import React, { useMemo } from 'react';
import { Wallet, TrendingUp, TrendingDown, PieChart as PieIcon } from 'lucide-react';
import { Widget, StockQuote } from '@/types';
import WidgetWrapper, { WidgetEmptyState } from './WidgetWrapper';
import { Skeleton } from '@/components/ui';
import { formatCurrency, formatPercentage, cn } from '@/lib/utils';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface PortfolioSummaryWidgetProps {
    widget: Widget;
    data?: StockQuote[] | null;
    isLoading?: boolean;
    error?: string | null;
    onRefresh?: () => void;
}

export default function PortfolioSummaryWidget({
    widget,
    data,
    isLoading = false,
    error = null,
    onRefresh,
}: PortfolioSummaryWidgetProps) {
    const { displayConfig } = widget;

    const stats = useMemo(() => {
        if (!data || !Array.isArray(data) || data.length === 0) return null;

        const totalValue = data.reduce((acc, q) => acc + (q.price * 10), 0); // Assuming 10 shares each for demo
        const totalChange = data.reduce((acc, q) => acc + (q.change * 10), 0);
        const dayChangePercent = (totalChange / (totalValue - totalChange)) * 100;

        // Group by sector or just slice for chart
        const chartData = data.slice(0, 5).map(q => ({
            name: q.symbol,
            value: q.price * 10
        }));

        return { totalValue, totalChange, dayChangePercent, chartData };
    }, [data]);

    if (isLoading) {
        return (
            <WidgetWrapper widget={widget} isLoading={isLoading}>
                <div className="space-y-4">
                    <Skeleton height={60} className="w-full" />
                    <Skeleton height={150} className="w-full" />
                </div>
            </WidgetWrapper>
        );
    }

    if (!data || data.length === 0 || !stats) {
        return (
            <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
                <WidgetEmptyState title="Portfolio Empty" description="Add symbols to see summary" />
            </WidgetWrapper>
        );
    }

    const COLORS = ['#00ff88', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899'];
    const isPositive = stats.totalChange >= 0;

    return (
        <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
            <div className="h-full flex flex-col gap-4 overflow-auto">
                {/* Total Value Card */}
                <div className="p-3 rounded-xl bg-dark-bg-hover border border-border-color">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-bold text-text-muted">Total Balance</span>
                        <Wallet className="w-3 h-3 text-accent-blue" />
                    </div>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-xl font-black text-text-primary">{formatCurrency(stats.totalValue)}</h3>
                        <div className={cn("text-[10px] font-bold flex items-center gap-0.5", isPositive ? "text-accent-green" : "text-accent-red")}>
                            {isPositive ? <TrendingUp className="w-2 h-2" /> : <TrendingDown className="w-2 h-2" />}
                            {formatPercentage(stats.dayChangePercent)}
                        </div>
                    </div>
                </div>

                {/* Allocation Chart */}
                <div className="flex-1 min-h-[140px] flex items-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={stats.chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={60}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {stats.chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '8px', fontSize: '10px' }}
                                itemStyle={{ color: 'var(--text-primary)' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex-1 space-y-1 pr-2">
                        {stats.chartData.map((d, i) => (
                            <div key={i} className="flex items-center justify-between text-[10px]">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                                    <span className="font-bold text-text-secondary">{d.name}</span>
                                </div>
                                <span className="text-text-muted">{Math.round((d.value / stats.totalValue) * 100)}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </WidgetWrapper>
    );
}
