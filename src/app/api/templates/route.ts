import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { WidgetType, DataFormat } from '@prisma/client';

// Dashboard templates with pre-built configurations
const TEMPLATES = [
    {
        name: 'Stock Watchlist',
        description: 'Track your favorite stocks with real-time prices and charts',
        category: 'stocks',
        config: {
            widgets: [
                {
                    type: 'WATCHLIST' as WidgetType,
                    title: 'My Watchlist',
                    apiConfig: {
                        provider: 'finnhub',
                        endpoint: 'batch-quotes',
                        symbols: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'],
                    },
                    displayConfig: { showSparkline: true, showChange: true },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 30,
                    layout: { x: 0, y: 0, w: 4, h: 5 },
                },
                {
                    type: 'CHART_LINE' as WidgetType,
                    title: 'AAPL Performance',
                    apiConfig: {
                        provider: 'finnhub',
                        endpoint: 'candles',
                        symbol: 'AAPL',
                    },
                    displayConfig: { chartType: 'line', showLegend: true, colors: ['#00ff88'] },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 60,
                    layout: { x: 4, y: 0, w: 8, h: 5 },
                },
                {
                    type: 'FINANCE_CARD' as WidgetType,
                    title: 'Apple Inc.',
                    apiConfig: { provider: 'finnhub', endpoint: 'quote', symbol: 'AAPL' },
                    displayConfig: { showSparkline: true, showChange: true, showVolume: true },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 15,
                    layout: { x: 0, y: 5, w: 3, h: 3 },
                },
                {
                    type: 'FINANCE_CARD' as WidgetType,
                    title: 'Microsoft Corp.',
                    apiConfig: { provider: 'finnhub', endpoint: 'quote', symbol: 'MSFT' },
                    displayConfig: { showSparkline: true, showChange: true, showVolume: true },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 15,
                    layout: { x: 3, y: 5, w: 3, h: 3 },
                },
                {
                    type: 'FINANCE_CARD' as WidgetType,
                    title: 'Tesla Inc.',
                    apiConfig: { provider: 'finnhub', endpoint: 'quote', symbol: 'TSLA' },
                    displayConfig: { showSparkline: true, showChange: true, showVolume: true },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 15,
                    layout: { x: 6, y: 5, w: 3, h: 3 },
                },
                {
                    type: 'FINANCE_CARD' as WidgetType,
                    title: 'Amazon.com',
                    apiConfig: { provider: 'finnhub', endpoint: 'quote', symbol: 'AMZN' },
                    displayConfig: { showSparkline: true, showChange: true, showVolume: true },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 15,
                    layout: { x: 9, y: 5, w: 3, h: 3 },
                },
            ],
        },
    },
    {
        name: 'Crypto Dashboard',
        description: 'Monitor cryptocurrency markets and trends',
        category: 'crypto',
        config: {
            widgets: [
                {
                    type: 'CHART_CANDLESTICK' as WidgetType,
                    title: 'BTC/USD',
                    apiConfig: {
                        provider: 'alpha_vantage',
                        function: 'TIME_SERIES_DAILY',
                        symbol: 'IBM', // Demo - replace with crypto endpoint
                    },
                    displayConfig: { chartType: 'candlestick', showVolume: true },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 60,
                    layout: { x: 0, y: 0, w: 8, h: 5 },
                },
                {
                    type: 'NEWS_FEED' as WidgetType,
                    title: 'Crypto News',
                    apiConfig: { provider: 'finnhub', endpoint: 'market-news' },
                    displayConfig: {},
                    dataFormat: 'RAW' as DataFormat,
                    refreshInterval: 120,
                    layout: { x: 8, y: 0, w: 4, h: 5 },
                },
            ],
        },
    },
    {
        name: 'Market Overview',
        description: 'Comprehensive market overview with gainers and losers',
        category: 'mixed',
        config: {
            widgets: [
                {
                    type: 'MARKET_GAINERS' as WidgetType,
                    title: 'Top Gainers',
                    apiConfig: {
                        provider: 'finnhub',
                        endpoint: 'batch-quotes',
                        symbols: ['NVDA', 'AMD', 'META'],
                    },
                    displayConfig: { showChange: true },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 60,
                    layout: { x: 0, y: 0, w: 6, h: 4 },
                },
                {
                    type: 'MARKET_LOSERS' as WidgetType,
                    title: 'Top Losers',
                    apiConfig: {
                        provider: 'finnhub',
                        endpoint: 'batch-quotes',
                        symbols: ['INTC', 'BA', 'DIS'],
                    },
                    displayConfig: { showChange: true },
                    dataFormat: 'CURRENCY_USD' as DataFormat,
                    refreshInterval: 60,
                    layout: { x: 6, y: 0, w: 6, h: 4 },
                },
                {
                    type: 'TABLE' as WidgetType,
                    title: 'Market Data',
                    apiConfig: {
                        provider: 'finnhub',
                        endpoint: 'batch-quotes',
                        symbols: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA'],
                    },
                    displayConfig: {
                        columns: [
                            { key: 'symbol', label: 'Symbol', sortable: true },
                            { key: 'price', label: 'Price', sortable: true, format: 'CURRENCY_USD' },
                            { key: 'change', label: 'Change', sortable: true },
                            { key: 'changePercent', label: 'Change %', sortable: true, format: 'PERCENTAGE' },
                        ],
                        pageSize: 10,
                        showSearch: true,
                    },
                    dataFormat: 'RAW' as DataFormat,
                    refreshInterval: 30,
                    layout: { x: 0, y: 4, w: 12, h: 5 },
                },
            ],
        },
    },
];

// GET /api/templates - Get dashboard templates
export async function GET() {
    try {
        // Check if templates exist in DB
        const dbTemplates = await prisma.dashboardTemplate.findMany({
            where: { isActive: true },
            orderBy: { usageCount: 'desc' },
        });

        if (dbTemplates.length > 0) {
            return NextResponse.json(dbTemplates);
        }

        // Return static templates if DB is empty
        return NextResponse.json(TEMPLATES.map((t, index) => ({
            id: `template-${index}`,
            ...t,
            isActive: true,
            usageCount: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
        })));
    } catch (error) {
        console.error('Error fetching templates:', error);
        // Return static templates on error
        return NextResponse.json(TEMPLATES.map((t, index) => ({
            id: `template-${index}`,
            ...t,
            isActive: true,
            usageCount: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
        })));
    }
}

// POST /api/templates/apply - Apply a template to create a new dashboard
export async function POST() {
    // Implementation will redirect to import route
    return NextResponse.json({ message: 'Use /api/import with template data' });
}
