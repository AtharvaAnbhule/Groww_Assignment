'use client';

import React, { useMemo } from 'react';
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts';
import { Widget, CandleData, TimeSeriesData } from '@/types';
import WidgetWrapper, { WidgetEmptyState } from './WidgetWrapper';
import { SkeletonChart } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/utils';

interface ChartWidgetProps {
    widget: Widget;
    data?: CandleData[] | TimeSeriesData[] | null;
    isLoading?: boolean;
    error?: string | null;
    onRefresh?: () => void;
}

export default function ChartWidget({
    widget,
    data,
    isLoading = false,
    error = null,
    onRefresh,
}: ChartWidgetProps) {
    const { displayConfig, dataFormat } = widget;
    const chartType = displayConfig?.chartType || 'line';
    const colors = displayConfig?.colors || ['#00ff88', '#3b82f6', '#8b5cf6'];
    const showLegend = displayConfig?.showLegend ?? true;
    const showGrid = displayConfig?.showGrid ?? true;

    // Format data for Recharts
    const chartData = useMemo(() => {
        if (!data || !Array.isArray(data)) return [];

        return data.map((item) => {
            // Handle CandleData
            if ('close' in item) {
                return {
                    date: formatDate(item.date, 'short'),
                    value: item.close,
                    open: item.open,
                    high: item.high,
                    low: item.low,
                    close: item.close,
                    volume: item.volume,
                };
            }
            // Handle TimeSeriesData
            return {
                date: formatDate(item.date, 'short'),
                value: item.value,
                label: item.label,
            };
        });
    }, [data]);

    // Custom tooltip
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (!active || !payload || !payload.length) return null;

        return (
            <div
                className="rounded-lg border p-3 shadow-lg"
                style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-color)'
                }}
            >
                <p
                    className="text-xs font-medium mb-2"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {label}
                </p>
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                        <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: entry.color }}
                        />
                        <span
                            className="text-sm"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            {dataFormat?.includes('CURRENCY')
                                ? formatCurrency(entry.value)
                                : entry.value.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        );
    };

    if (isLoading) {
        return (
            <WidgetWrapper widget={widget} isLoading={isLoading}>
                <SkeletonChart />
            </WidgetWrapper>
        );
    }

    return (
        <WidgetWrapper
            widget={widget}
            isLoading={isLoading}
            error={error}
            onRefresh={onRefresh}
        >
            {!chartData.length ? (
                <WidgetEmptyState
                    title="No chart data"
                    description="Configure API to load chart data"
                />
            ) : (
                <div className="h-full min-h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'area' ? (
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id={`gradient-${widget.id}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={colors[0]} stopOpacity={0.3} />
                                        <stop offset="100%" stopColor={colors[0]} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                {showGrid && (
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="var(--border-color)"
                                        opacity={0.5}
                                    />
                                )}
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value) =>
                                        dataFormat?.includes('CURRENCY')
                                            ? formatCurrency(value, 'USD', true)
                                            : value.toLocaleString()
                                    }
                                    width={60}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                {showLegend && <Legend />}
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke={colors[0]}
                                    strokeWidth={2}
                                    fill={`url(#gradient-${widget.id})`}
                                    dot={false}
                                    activeDot={{ r: 4, fill: colors[0] }}
                                />
                            </AreaChart>
                        ) : (
                            <LineChart data={chartData}>
                                {showGrid && (
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="var(--border-color)"
                                        opacity={0.5}
                                    />
                                )}
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value) =>
                                        dataFormat?.includes('CURRENCY')
                                            ? formatCurrency(value, 'USD', true)
                                            : value.toLocaleString()
                                    }
                                    width={60}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                {showLegend && <Legend />}
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke={colors[0]}
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 4, fill: colors[0] }}
                                />
                                {displayConfig?.showVolume && (
                                    <Line
                                        type="monotone"
                                        dataKey="volume"
                                        stroke={colors[1] || '#3b82f6'}
                                        strokeWidth={1}
                                        dot={false}
                                        yAxisId="right"
                                    />
                                )}
                            </LineChart>
                        )}
                    </ResponsiveContainer>
                </div>
            )}
        </WidgetWrapper>
    );
}
