'use client';

import React from 'react';
import { TrendingUp, TrendingDown, Plus } from 'lucide-react';
import { Widget, StockQuote } from '@/types';
import WidgetWrapper, { WidgetEmptyState } from './WidgetWrapper';
import { Skeleton, Button } from '@/components/ui';
import { formatCurrency, formatPercentage, getChangeColor, cn } from '@/lib/utils';

interface WatchlistWidgetProps {
    widget: Widget;
    data?: StockQuote[] | null;
    isLoading?: boolean;
    error?: string | null;
    onRefresh?: () => void;
    onAddSymbol?: () => void;
    onSymbolClick?: (symbol: string) => void;
}

export default function WatchlistWidget({
    widget,
    data,
    isLoading = false,
    error = null,
    onRefresh,
    onAddSymbol,
    onSymbolClick,
}: WatchlistWidgetProps) {
    const { displayConfig } = widget;
    const showChange = displayConfig?.showChange ?? true;
    const showSparkline = displayConfig?.showSparkline ?? true;

    if (isLoading) {
        return (
            <WidgetWrapper widget={widget} isLoading={isLoading}>
                <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center justify-between p-2">
                            <div className="flex items-center gap-3">
                                <Skeleton width={32} height={32} variant="circular" />
                                <Skeleton width={60} height={16} />
                            </div>
                            <div className="text-right">
                                <Skeleton width={70} height={16} />
                                <Skeleton width={50} height={12} className="mt-1" />
                            </div>
                        </div>
                    ))}
                </div>
            </WidgetWrapper>
        );
    }

    if (!data || data.length === 0) {
        return (
            <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
                <WidgetEmptyState
                    title="Empty Watchlist"
                    description="Add symbols to track"
                    actionLabel="Add Symbol"
                    onAction={onAddSymbol}
                />
            </WidgetWrapper>
        );
    }

    return (
        <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
            <div className="h-full flex flex-col">
                {/* Header row */}
                <div
                    className="flex items-center justify-between px-2 pb-2 mb-2 border-b text-xs"
                    style={{
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-muted)'
                    }}
                >
                    <span>Symbol</span>
                    <span>Price / Change</span>
                </div>

                {/* Symbols list */}
                <div className="flex-1 overflow-y-auto space-y-1">
                    {data.map((quote) => (
                        <WatchlistItem
                            key={quote.symbol}
                            quote={quote}
                            showChange={showChange}
                            onClick={onSymbolClick ? () => onSymbolClick(quote.symbol) : undefined}
                        />
                    ))}
                </div>

                {/* Add button */}
                {onAddSymbol && (
                    <div
                        className="pt-3 mt-2 border-t"
                        style={{ borderColor: 'var(--border-color)' }}
                    >
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full"
                            onClick={onAddSymbol}
                            icon={<Plus className="w-4 h-4" />}
                        >
                            Add Symbol
                        </Button>
                    </div>
                )}
            </div>
        </WidgetWrapper>
    );
}

function WatchlistItem({
    quote,
    showChange,
    onClick,
}: {
    quote: StockQuote;
    showChange: boolean;
    onClick?: () => void;
}) {
    const isPositive = quote.change >= 0;
    const changeColor = getChangeColor(quote.change);
    const TrendIcon = isPositive ? TrendingUp : TrendingDown;

    return (
        <button
            onClick={onClick}
            className={cn(
                'w-full flex items-center justify-between p-2 rounded-lg transition-colors text-left',
                'hover:bg-dark-bg-hover'
            )}
        >
            <div className="flex items-center gap-3">
                <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs"
                    style={{
                        backgroundColor: isPositive
                            ? 'rgba(0, 255, 136, 0.1)'
                            : 'rgba(255, 71, 87, 0.1)',
                        color: changeColor,
                    }}
                >
                    {quote.symbol.slice(0, 2)}
                </div>
                <div>
                    <div
                        className="font-medium text-sm"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        {quote.symbol}
                    </div>
                    {quote.name && (
                        <div
                            className="text-xs truncate max-w-[100px]"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            {quote.name}
                        </div>
                    )}
                </div>
            </div>

            <div className="text-right">
                <div
                    className="font-semibold text-sm"
                    style={{ color: 'var(--text-primary)' }}
                >
                    {formatCurrency(quote.price)}
                </div>
                {showChange && (
                    <div
                        className="flex items-center justify-end gap-1 text-xs"
                        style={{ color: changeColor }}
                    >
                        <TrendIcon className="w-3 h-3" />
                        {formatPercentage(quote.changePercent)}
                    </div>
                )}
            </div>
        </button>
    );
}

// Market Gainers/Losers variants
export function MarketMoversWidget({
    widget,
    data,
    isLoading = false,
    error = null,
    onRefresh,
    type = 'gainers',
}: WatchlistWidgetProps & { type?: 'gainers' | 'losers' }) {
    const isGainers = type === 'gainers';
    const sortedData = data
        ?.slice()
        .sort((a, b) =>
            isGainers
                ? b.changePercent - a.changePercent
                : a.changePercent - b.changePercent
        );

    return (
        <WidgetWrapper widget={widget} isLoading={isLoading} error={error} onRefresh={onRefresh}>
            {!sortedData || sortedData.length === 0 ? (
                <WidgetEmptyState
                    title={`No ${type}`}
                    description="Configure symbols to display"
                />
            ) : (
                <div className="space-y-2">
                    {sortedData.map((quote, index) => (
                        <div
                            key={quote.symbol}
                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-bg-hover"
                        >
                            {/* Rank */}
                            <span
                                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                                style={{
                                    backgroundColor: isGainers
                                        ? 'rgba(0, 255, 136, 0.1)'
                                        : 'rgba(255, 71, 87, 0.1)',
                                    color: isGainers ? 'var(--accent-green)' : 'var(--accent-red)',
                                }}
                            >
                                {index + 1}
                            </span>

                            {/* Symbol */}
                            <div className="flex-1">
                                <div
                                    className="font-medium text-sm"
                                    style={{ color: 'var(--text-primary)' }}
                                >
                                    {quote.symbol}
                                </div>
                            </div>

                            {/* Price & Change */}
                            <div className="text-right">
                                <div
                                    className="text-sm"
                                    style={{ color: 'var(--text-primary)' }}
                                >
                                    {formatCurrency(quote.price)}
                                </div>
                                <div
                                    className="text-xs font-medium"
                                    style={{
                                        color: isGainers
                                            ? 'var(--accent-green)'
                                            : 'var(--accent-red)',
                                    }}
                                >
                                    {formatPercentage(quote.changePercent)}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </WidgetWrapper>
    );
}
