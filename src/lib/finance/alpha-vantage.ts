import {
    AlphaVantageQuote,
    AlphaVantageTimeSeries,
    StockQuote,
    CandleData,
    ApiResponse
} from '@/types';
import { getCacheKey, getFromCache, setCache } from './cache';

const BASE_URL = 'https://www.alphavantage.co/query';

// Get API key from environment
function getApiKey(): string {
    return process.env.ALPHA_VANTAGE_API_KEY || 'demo';
}

// Make Alpha Vantage API request
async function makeRequest<T>(
    params: Record<string, string>,
    cacheTtl?: number
): Promise<ApiResponse<T>> {
    const apiKey = getApiKey();
    const symbol = params['symbol'] || '';

    // Alpha Vantage "demo" key only works for "IBM"
    if (apiKey === 'demo' && symbol && symbol.toUpperCase() !== 'IBM') {
        return {
            success: false,
            error: 'The "demo" API key only works for the symbol "IBM". Set ALPHA_VANTAGE_API_KEY in your .env file to track other stocks.',
            timestamp: Date.now(),
        };
    }

    const funcName = params['function'] || '';
    const cacheKey = getCacheKey('alpha_vantage', funcName, params);

    // Check cache first
    const cached = getFromCache<T>(cacheKey);
    if (cached) {
        return {
            success: true,
            data: cached,
            cached: true,
            timestamp: Date.now(),
        };
    }

    try {
        const url = new URL(BASE_URL);
        url.searchParams.append('apikey', apiKey);

        for (const [key, value] of Object.entries(params)) {
            if (value !== undefined && value !== null) {
                url.searchParams.append(key, String(value));
            }
        }

        const response = await fetch(url.toString(), {
            headers: { 'User-Agent': 'request' }
        });

        if (!response.ok) {
            let errorMsg = `HTTP error! status: ${response.status}`;
            if (response.status === 429) {
                errorMsg = 'Rate limit exceeded. Alpha Vantage has a strict limit (25 requests per day for free keys).';
            } else if (response.status === 403) {
                errorMsg = 'Access forbidden. Your API key may be invalid or restricted.';
            }

            const error = new Error(errorMsg) as any;
            error.status = response.status;
            throw error;
        }

        const data = await response.json();

        // Check for API error messages
        if (data['Error Message']) {
            throw new Error(data['Error Message']);
        }

        if (data['Note']) {
            const note = data['Note'];
            // If it's a rate limit warning, throw it as an error so the UI handles it
            if (note.toLowerCase().includes('rate limit')) {
                throw new Error('Alpha Vantage rate limit reached (25 requests per day for free keys).');
            }
            console.warn('Alpha Vantage note:', note);
        }

        // Cache the response
        setCache(cacheKey, data, 'alpha_vantage', funcName, cacheTtl);

        return {
            success: true,
            data: data as T,
            cached: false,
            timestamp: Date.now(),
        };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            status: (error as any).status,
            timestamp: Date.now(),
        };
    }
}

// Get stock quote
export async function getQuote(symbol: string): Promise<ApiResponse<StockQuote>> {
    if (!symbol) return { success: false, error: 'Symbol is required', timestamp: Date.now() };

    const response = await makeRequest<AlphaVantageQuote>({
        function: 'GLOBAL_QUOTE',
        symbol: symbol.toUpperCase(),
    });

    if (!response.success || !response.data) {
        return {
            success: false,
            error: response.error || 'No data received',
            timestamp: response.timestamp,
        } as ApiResponse<StockQuote>;
    }

    const quote = (response.data as any)['Global Quote'];

    if (!quote || !(quote['05. price'] || quote['05. Price'])) {
        return {
            success: false,
            error: 'Invalid quote data or symbol not found',
            timestamp: response.timestamp,
        };
    }

    return {
        success: true,
        data: {
            symbol: quote['01. symbol'] || quote['01. Symbol'] || symbol.toUpperCase(),
            price: parseFloat(quote['05. price'] || quote['05. Price'] || '0'),
            change: parseFloat(quote['09. change'] || quote['09. Change'] || '0'),
            changePercent: parseFloat((quote['10. change percent'] || quote['10. Change Percent'] || '0').replace('%', '')),
            open: parseFloat(quote['02. open'] || quote['02. Open'] || '0'),
            high: parseFloat(quote['03. high'] || quote['03. High'] || '0'),
            low: parseFloat(quote['04. low'] || quote['04. Low'] || '0'),
            previousClose: parseFloat(quote['08. previous close'] || quote['08. Previous Close'] || '0'),
            volume: parseInt(quote['06. volume'] || quote['06. Volume'] || '0', 10),
            timestamp: new Date(),
        },
        cached: response.cached,
        timestamp: response.timestamp,
    };
}

// Get intraday time series
export async function getIntraday(
    symbol: string,
    interval: '1min' | '5min' | '15min' | '30min' | '60min' = '5min'
): Promise<ApiResponse<CandleData[]>> {
    if (!symbol) return { success: false, error: 'Symbol is required', timestamp: Date.now() };

    const response = await makeRequest<AlphaVantageTimeSeries>({
        function: 'TIME_SERIES_INTRADAY',
        symbol: symbol.toUpperCase(),
        interval,
        outputsize: 'compact',
    });

    if (!response.success || !response.data) {
        return {
            success: false,
            error: response.error || 'No data received',
            timestamp: response.timestamp,
        } as ApiResponse<CandleData[]>;
    }

    // Dynamic key detection for "Time Series (X)"
    const intradayData = response.data as any;
    const timeSeriesKey = Object.keys(intradayData).find(k => k.toLowerCase().includes('time series'));
    const timeSeries = timeSeriesKey ? (intradayData[timeSeriesKey] as Record<string, any>) : null;

    if (!timeSeries) {
        return {
            success: false,
            error: 'No time series data found',
            timestamp: response.timestamp,
        };
    }

    const candles: CandleData[] = Object.entries(timeSeries)
        .map(([dateStr, values]) => ({
            date: new Date(dateStr),
            open: parseFloat(values['1. open']),
            high: parseFloat(values['2. high']),
            low: parseFloat(values['3. low']),
            close: parseFloat(values['4. close']),
            volume: parseInt(values['5. volume'], 10),
        }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());

    return {
        success: true,
        data: candles,
        cached: response.cached,
        timestamp: response.timestamp,
    };
}

// Get daily time series
export async function getDaily(
    symbol: string,
    outputSize: 'compact' | 'full' = 'compact'
): Promise<ApiResponse<CandleData[]>> {
    if (!symbol) return { success: false, error: 'Symbol is required', timestamp: Date.now() };

    const response = await makeRequest<AlphaVantageTimeSeries>(
        {
            function: 'TIME_SERIES_DAILY',
            symbol: symbol.toUpperCase(),
            outputsize: outputSize,
        },
        60 * 1000 // Cache for 1 minute
    );

    if (!response.success || !response.data) {
        return {
            success: false,
            error: response.error || 'No data received',
            timestamp: response.timestamp,
        } as ApiResponse<CandleData[]>;
    }

    // Dynamic key detection for "Time Series (Daily)"
    const dailyData = response.data as any;
    const dailyTimeSeriesKey = Object.keys(dailyData).find(k => k.toLowerCase().includes('time series'));
    const timeSeries = dailyTimeSeriesKey ? (dailyData[dailyTimeSeriesKey] as Record<string, any>) : null;

    if (!timeSeries) {
        return {
            success: false,
            error: 'No time series data found',
            timestamp: response.timestamp,
        };
    }

    const candles: CandleData[] = Object.entries(timeSeries)
        .map(([dateStr, values]) => ({
            date: new Date(dateStr),
            open: parseFloat(values['1. open']),
            high: parseFloat(values['2. high']),
            low: parseFloat(values['3. low']),
            close: parseFloat(values['4. close']),
            volume: parseInt(values['5. volume'], 10),
        }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());

    return {
        success: true,
        data: candles,
        cached: response.cached,
        timestamp: response.timestamp,
    };
}

// Get weekly time series
export async function getWeekly(symbol: string): Promise<ApiResponse<CandleData[]>> {
    if (!symbol) return { success: false, error: 'Symbol is required', timestamp: Date.now() };

    const response = await makeRequest<AlphaVantageTimeSeries>(
        {
            function: 'TIME_SERIES_WEEKLY',
            symbol: symbol.toUpperCase(),
        },
        5 * 60 * 1000 // Cache for 5 minutes
    );

    if (!response.success || !response.data) {
        return {
            success: false,
            error: response.error || 'No data received',
            timestamp: response.timestamp,
        } as ApiResponse<CandleData[]>;
    }

    // Dynamic key detection for "Weekly Time Series"
    const weeklyData = response.data as any;
    const weeklyTimeSeriesKey = Object.keys(weeklyData).find(k => k.toLowerCase().includes('time series'));
    const timeSeries = weeklyTimeSeriesKey ? (weeklyData[weeklyTimeSeriesKey] as Record<string, any>) : null;

    if (!timeSeries) {
        return {
            success: false,
            error: 'No time series data found',
            timestamp: response.timestamp,
        };
    }

    const candles: CandleData[] = Object.entries(timeSeries)
        .map(([dateStr, values]) => ({
            date: new Date(dateStr),
            open: parseFloat(values['1. open']),
            high: parseFloat(values['2. high']),
            low: parseFloat(values['3. low']),
            close: parseFloat(values['4. close']),
            volume: parseInt(values['5. volume'], 10),
        }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());

    return {
        success: true,
        data: candles,
        cached: response.cached,
        timestamp: response.timestamp,
    };
}

// Search symbols
export async function searchSymbols(
    keywords: string
): Promise<ApiResponse<Array<{ symbol: string; name: string; type: string; region: string }>>> {
    if (!keywords) return { success: false, error: 'Keywords are required', timestamp: Date.now() };

    const response = await makeRequest<{
        bestMatches: Array<{
            '1. symbol': string;
            '2. name': string;
            '3. type': string;
            '4. region': string;
        }>;
    }>({
        function: 'SYMBOL_SEARCH',
        keywords,
    });

    if (!response.success || !response.data) {
        return {
            success: false,
            error: response.error || 'Search failed',
            timestamp: response.timestamp,
        };
    }

    return {
        success: true,
        data: response.data.bestMatches.map((match) => ({
            symbol: match['1. symbol'],
            name: match['2. name'],
            type: match['3. type'],
            region: match['4. region'],
        })),
        cached: response.cached,
        timestamp: response.timestamp,
    };
}

// Get top movers (gainers, losers, most active)
export async function getTopMovers(): Promise<ApiResponse<any>> {
    return makeRequest<any>({
        function: 'TOP_GAINERS_LOSERS',
    });
}

// Generic request for any Alpha Vantage function
export async function genericRequest(
    func: string,
    params: Record<string, string> = {}
): Promise<ApiResponse<any>> {
    return makeRequest<any>({
        function: func,
        ...params,
    });
}

export const alphaVantage = {
    getQuote,
    getIntraday,
    getDaily,
    getWeekly,
    searchSymbols,
    getTopMovers,
    genericRequest,
};
