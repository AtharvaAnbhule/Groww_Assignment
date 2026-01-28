'use client';

import React from 'react';
import { Widget, WidgetType, CandleData, StockQuote, FieldMapping, NewsItem } from '@/types';
import {
    ChartWidget,
    FinanceCard,
    TableWidget,
    WatchlistWidget,
    MarketMoversWidget,
    PerformanceMetricsWidget,
    NewsFeedWidget,
    PortfolioSummaryWidget,
    WidgetWrapper,
    WidgetEmptyState
} from '@/components/widgets';
import { getNestedValue } from '@/lib/utils';

interface WidgetFactoryProps {
    widget: Widget;
    data?: any; // Changed from unknown to any for easier handling
    isLoading?: boolean;
    error?: string | null;
}

export default function WidgetFactory({
    widget,
    data,
    isLoading = false,
    error = null,
}: WidgetFactoryProps) {
    const renderWidget = () => {
        // Extract raw data
        const rawData = (data as any)?.success !== undefined ? (data as any).data : data;

        // Apply field mappings if they exist
        const mappings = widget.apiConfig?.fieldMappings || [];
        const processedData = mappings.length > 0
            ? (Array.isArray(rawData)
                ? rawData.map(item => {
                    const mapped: any = { ...item };
                    mappings.forEach(m => {
                        mapped[m.targetField] = getNestedValue(item, m.sourcePath);
                    });
                    return mapped;
                })
                : (() => {
                    const mapped: any = { ...rawData };
                    mappings.forEach(m => {
                        mapped[m.targetField] = getNestedValue(rawData, m.sourcePath);
                    });
                    return mapped;
                })()
            )
            : rawData;

        switch (widget.type) {
            case 'CHART_LINE':
            case 'CHART_AREA':
                return (
                    <ChartWidget
                        widget={widget}
                        data={processedData as CandleData[] | null}
                        isLoading={isLoading}
                        error={error}
                    />
                );

            case 'CHART_CANDLESTICK':
                return (
                    <ChartWidget
                        widget={{
                            ...widget,
                            displayConfig: { ...widget.displayConfig, chartType: 'candlestick' }
                        }}
                        data={processedData as CandleData[] | null}
                        isLoading={isLoading}
                        error={error}
                    />
                );

            case 'FINANCE_CARD': {
                // Determine if data is a single quote or an array of candles
                let quoteData: StockQuote | null = null;
                let sparkline: number[] = [];

                if (processedData) {
                    if (Array.isArray(processedData) && processedData.length > 0) {
                        // If we have candle data, use the latest candle as the quote
                        const lastCandle = processedData[processedData.length - 1];
                        if ('close' in lastCandle || 'price' in lastCandle) {
                            const prevCandle = processedData.length > 1 ? processedData[processedData.length - 2] : lastCandle;
                            const price = lastCandle.price ?? lastCandle.close;
                            const prevPrice = prevCandle.price ?? prevCandle.close;
                            const change = price - prevPrice;
                            const changePercent = prevPrice !== 0 ? (change / prevPrice) * 100 : 0;

                            quoteData = {
                                symbol: lastCandle.symbol || widget.apiConfig?.symbol || 'Unknown',
                                price: price,
                                change: lastCandle.change ?? change,
                                changePercent: lastCandle.changePercent ?? changePercent,
                                open: lastCandle.open,
                                high: lastCandle.high,
                                low: lastCandle.low,
                                previousClose: prevPrice,
                                volume: lastCandle.volume,
                                timestamp: lastCandle.date || lastCandle.timestamp,
                            };
                            sparkline = processedData.map((c: any) => c.price ?? c.close);
                        }
                    } else if (processedData && typeof processedData === 'object' && ('price' in processedData || 'close' in processedData)) {
                        const d = processedData as any;
                        quoteData = {
                            symbol: d.symbol || widget.apiConfig?.symbol || 'Unknown',
                            price: d.price ?? d.close,
                            change: d.change ?? 0,
                            changePercent: d.changePercent ?? 0,
                            open: d.open ?? 0,
                            high: d.high ?? 0,
                            low: d.low ?? 0,
                            previousClose: d.previousClose ?? (d.price - d.change),
                            volume: d.volume ?? 0,
                            timestamp: d.timestamp || d.date || new Date(),
                        };
                    }
                }

                return (
                    <FinanceCard
                        widget={widget}
                        data={quoteData}
                        isLoading={isLoading}
                        error={error}
                        sparklineData={sparkline}
                    />
                );
            }

            case 'TABLE':
                return (
                    <TableWidget
                        widget={widget}
                        data={processedData as StockQuote[] | null}
                        isLoading={isLoading}
                        error={error}
                    />
                );

            case 'WATCHLIST':
                return (
                    <WatchlistWidget
                        widget={widget}
                        data={processedData as StockQuote[] | null}
                        isLoading={isLoading}
                        error={error}
                    />
                );

            case 'MARKET_GAINERS':
                return (
                    <MarketMoversWidget
                        widget={widget}
                        data={processedData as StockQuote[] | null}
                        isLoading={isLoading}
                        error={error}
                        type="gainers"
                    />
                );

            case 'MARKET_LOSERS':
                return (
                    <MarketMoversWidget
                        widget={widget}
                        data={processedData as StockQuote[] | null}
                        isLoading={isLoading}
                        error={error}
                        type="losers"
                    />
                );

            case 'PERFORMANCE_METRICS':
                return (
                    <PerformanceMetricsWidget
                        widget={widget}
                        data={processedData}
                        isLoading={isLoading}
                        error={error}
                    />
                );

            case 'NEWS_FEED':
                return (
                    <NewsFeedWidget
                        widget={widget}
                        data={processedData as NewsItem[] | null}
                        isLoading={isLoading}
                        error={error}
                    />
                );

            case 'PORTFOLIO_SUMMARY':
                return (
                    <PortfolioSummaryWidget
                        widget={widget}
                        data={processedData as StockQuote[] | null}
                        isLoading={isLoading}
                        error={error}
                    />
                );

            default:
                return (
                    <WidgetWrapper widget={widget}>
                        <WidgetEmptyState
                            title="Unknown Widget"
                            description={`Widget type "${widget.type}" is not supported`}
                        />
                    </WidgetWrapper>
                );
        }
    };

    return <div className="h-full">{renderWidget()}</div>;
}

// Widget type configuration for the add widget modal
export const WIDGET_TYPE_CONFIG: Record<WidgetType, {
    label: string;
    description: string;
    icon: string;
    defaultConfig: Partial<Widget>;
}> = {
    CHART_LINE: {
        label: 'Line Chart',
        description: 'Display time-series data as a line chart',
        icon: '📈',
        defaultConfig: {
            displayConfig: { chartType: 'line', showLegend: true, showGrid: true, colors: ['#00ff88'] },
            refreshInterval: 60,
        },
    },
    CHART_CANDLESTICK: {
        label: 'Candlestick Chart',
        description: 'OHLC candlestick chart for stock data',
        icon: '🕯️',
        defaultConfig: {
            displayConfig: { chartType: 'candlestick', showVolume: true },
            refreshInterval: 60,
        },
    },
    CHART_AREA: {
        label: 'Area Chart',
        description: 'Filled area chart for trends',
        icon: '📊',
        defaultConfig: {
            displayConfig: { chartType: 'area', showLegend: true, colors: ['#3b82f6'] },
            refreshInterval: 60,
        },
    },
    TABLE: {
        label: 'Data Table',
        description: 'Tabular data with search and sorting',
        icon: '📋',
        defaultConfig: {
            displayConfig: { showSearch: true, sortable: true, pageSize: 10 },
            refreshInterval: 30,
        },
    },
    FINANCE_CARD: {
        label: 'Finance Card',
        description: 'Single stock/crypto price card',
        icon: '💳',
        defaultConfig: {
            displayConfig: { showSparkline: true, showChange: true, showVolume: true },
            refreshInterval: 15,
        },
    },
    WATCHLIST: {
        label: 'Watchlist',
        description: 'Track multiple symbols',
        icon: '👀',
        defaultConfig: {
            displayConfig: { showChange: true },
            refreshInterval: 30,
        },
    },
    MARKET_GAINERS: {
        label: 'Top Gainers',
        description: 'Best performing stocks',
        icon: '🚀',
        defaultConfig: {
            displayConfig: { showChange: true },
            refreshInterval: 60,
        },
    },
    MARKET_LOSERS: {
        label: 'Top Losers',
        description: 'Worst performing stocks',
        icon: '📉',
        defaultConfig: {
            displayConfig: { showChange: true },
            refreshInterval: 60,
        },
    },
    PERFORMANCE_METRICS: {
        label: 'Performance',
        description: 'Portfolio performance metrics',
        icon: '⚡',
        defaultConfig: {
            refreshInterval: 120,
        },
    },
    NEWS_FEED: {
        label: 'News Feed',
        description: 'Financial news and updates',
        icon: '📰',
        defaultConfig: {
            refreshInterval: 120,
        },
    },
    PORTFOLIO_SUMMARY: {
        label: 'Portfolio',
        description: 'Portfolio summary and allocation',
        icon: '💼',
        defaultConfig: {
            refreshInterval: 60,
        },
    },
};
