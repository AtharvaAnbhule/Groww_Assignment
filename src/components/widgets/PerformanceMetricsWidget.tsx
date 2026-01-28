'use client';

import React from 'react';
import { Widget } from '@/types';
import WidgetWrapper, { WidgetEmptyState } from './WidgetWrapper';
import { Skeleton } from '@/components/ui';
import { formatCurrency, formatNumber, cn } from '@/lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface PerformanceMetricsWidgetProps {
    widget: Widget;
    data?: any;
    isLoading?: boolean;
    error?: string | null;
    onRefresh?: () => void;
}

export default function PerformanceMetricsWidget({
    widget,
    data,
    isLoading = false,
    error = null,
    onRefresh,
}: PerformanceMetricsWidgetProps) {
    if (isLoading) {
        return (
            <WidgetWrapper widget={widget} isLoading={isLoading}>
                <div className="space-y-4 p-2">
                    <Skeleton height={20} className="w-1/2" />
                    <div className="grid grid-cols-2 gap-4">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="space-y-1">
                                <Skeleton height={12} className="w-2/3" />
                                <Skeleton height={20} className="w-full" />
                            </div>
                        ))}
                    </div>
                </div>
            </WidgetWrapper>
        );
    }

    if (!data || Object.keys(data).length === 0) {
        return (
            <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
                <WidgetEmptyState title="No data" description="Configure a valid symbol" />
            </WidgetWrapper>
        );
    }

    // Handle Alpha Vantage OVERVIEW data or mapped fields
    const stats = [
        { label: '52 Week High', value: data.High52Week || data['52WeekHigh'] || data.high52, type: 'currency' },
        { label: '52 Week Low', value: data.Low52Week || data['52WeekLow'] || data.low52, type: 'currency' },
        { label: 'P/E Ratio', value: data.PERatio || data.pe, type: 'number' },
        { label: 'EPS', value: data.EPS || data.eps, type: 'number' },
        { label: 'Market Cap', value: data.MarketCapitalization || data.marketCap, type: 'compact' },
        { label: 'Dividend Yield', value: data.DividendYield || data.dividendYield, type: 'percent' },
        { label: 'Profit Margin', value: data.ProfitMargin || data.profitMargin, type: 'percent' },
        { label: 'Beta', value: data.Beta || data.beta, type: 'number' },
    ].filter(s => s.value !== undefined && s.value !== null && s.value !== 'None');

    const formatStat = (stat: any) => {
        const val = parseFloat(stat.value);
        if (isNaN(val)) return stat.value;

        switch (stat.type) {
            case 'currency': return formatCurrency(val);
            case 'number': return val.toFixed(2);
            case 'compact': return formatNumber(val, true);
            case 'percent': return `${(val * 100).toFixed(2)}%`;
            default: return String(val);
        }
    };

    return (
        <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
            <div className="h-full flex flex-col gap-4 overflow-auto p-1">
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {stats.map((stat, i) => (
                        <div key={i} className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'var(--text-muted)' }}>
                                {stat.label}
                            </span>
                            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                                {formatStat(stat)}
                            </span>
                        </div>
                    ))}
                </div>

                {stats.length === 0 && (
                    <div className="flex-1 flex items-center justify-center text-xs italic" style={{ color: 'var(--text-muted)' }}>
                        No specific metrics found in data
                    </div>
                )}
            </div>
        </WidgetWrapper>
    );
}
