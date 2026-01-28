import {
    FinnhubQuote,
    FinnhubCandle,
    FinnhubCompanyProfile,
    FinnhubNews,
    StockQuote,
    CandleData,
    NewsItem,
    ApiResponse
} from '@/types';
import { getCacheKey, getFromCache, setCache } from './cache';

const BASE_URL = 'https://finnhub.io/api/v1';

/* -----------------------------------------------------
   Utils
----------------------------------------------------- */

function getApiKey(): string {
    return process.env.FINNHUB_API_KEY || 'demo';
}

function isNonEmptyObject(obj: unknown): obj is Record<string, any> {
    return typeof obj === 'object' && obj !== null && Object.keys(obj).length > 0;
}

/* -----------------------------------------------------
   Core request handler (FREE TIER SAFE)
----------------------------------------------------- */

async function makeRequest<T>(
    endpoint: string,
    params: Record<string, string> = {},
    cacheTtl?: number
): Promise<ApiResponse<T>> {

    const cacheKey = getCacheKey('finnhub', endpoint, params);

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
        const url = new URL(`${BASE_URL}${endpoint}`);
        url.searchParams.append('token', getApiKey());

        Object.entries(params).forEach(([k, v]) => {
            if (v) url.searchParams.append(k, v);
        });

        const res = await fetch(url.toString());
        const data = await res.json();

        // Finnhub error format
        if (data?.error) {
            throw new Error(data.error);
        }

        // Cache ONLY valid data
        if (isNonEmptyObject(data)) {
            setCache(cacheKey, data, 'finnhub', endpoint, cacheTtl);
        }

        return {
            success: true,
            data: data as T,
            cached: false,
            timestamp: Date.now(),
        };

    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err.message : 'Unknown error',
            timestamp: Date.now(),
        };
    }
}

/* -----------------------------------------------------
   Quote (NO "NO SYMBOL" FALSE ERROR)
----------------------------------------------------- */

export async function getQuote(symbol: string): Promise<ApiResponse<StockQuote>> {
    if (!symbol?.trim()) {
        return { success: false, error: 'Symbol is required', timestamp: Date.now() };
    }

    const res = await makeRequest<FinnhubQuote>('/quote', {
        symbol: symbol.toUpperCase(),
    });

    const q = res.data;

    // FREE TIER: empty quote is common
    if (!q || (q.c === 0 && q.o === 0)) {
        return {
            success: true,
            data: {
                symbol: symbol.toUpperCase(),
                price: 0,
                change: 0,
                changePercent: 0,
                open: 0,
                high: 0,
                low: 0,
                previousClose: 0,
                volume: 0,
                timestamp: new Date(),
            },
            cached: res.cached,
            timestamp: res.timestamp,
        };
    }

    return {
        success: true,
        data: {
            symbol: symbol.toUpperCase(),
            price: q.c ?? 0,
            change: q.d ?? 0,
            changePercent: q.dp ?? 0,
            open: q.o ?? 0,
            high: q.h ?? 0,
            low: q.l ?? 0,
            previousClose: q.pc ?? 0,
            volume: 0,
            timestamp: new Date((q.t ?? Date.now()) * 1000),
        },
        cached: res.cached,
        timestamp: res.timestamp,
    };
}

/* -----------------------------------------------------
   Candles (Daily / Intraday / Weekly)
----------------------------------------------------- */

export async function getCandles(
    symbol: string,
    resolution: '1' | '5' | '15' | '30' | '60' | 'D' | 'W' | 'M' = 'D',
    from?: number,
    to?: number
): Promise<ApiResponse<CandleData[]>> {

    const now = Math.floor(Date.now() / 1000);
    const start = from ?? now - 365 * 24 * 60 * 60;

    const res = await makeRequest<FinnhubCandle>(
        '/stock/candle',
        {
            symbol: symbol.toUpperCase(),
            resolution,
            from: String(start),
            to: String(to ?? now),
        },
        resolution === 'D' ? 60_000 : 30_000
    );

    const d = res.data;

    if (!d || d.s !== 'ok' || !Array.isArray(d.t)) {
        return { success: true, data: [], timestamp: res.timestamp };
    }

    const candles: CandleData[] = d.t.map((t, i) => ({
        date: new Date(t * 1000),
        open: d.o[i],
        high: d.h[i],
        low: d.l[i],
        close: d.c[i],
        volume: d.v[i],
    }));

    return {
        success: true,
        data: candles,
        cached: res.cached,
        timestamp: res.timestamp,
    };
}

/* -----------------------------------------------------
   Company Profile (FREE)
----------------------------------------------------- */

export async function getCompanyProfile(
    symbol: string
): Promise<ApiResponse<FinnhubCompanyProfile>> {
    return makeRequest<FinnhubCompanyProfile>(
        '/stock/profile2',
        { symbol: symbol.toUpperCase() },
        5 * 60 * 1000
    );
}

/* -----------------------------------------------------
   Market News (GENERAL only – FREE)
----------------------------------------------------- */

export async function getMarketNews(): Promise<ApiResponse<NewsItem[]>> {
    const res = await makeRequest<FinnhubNews[]>(
        '/news',
        { category: 'general' },
        60_000
    );

    if (!Array.isArray(res.data)) {
        return { success: true, data: [], timestamp: res.timestamp };
    }

    return {
        success: true,
        data: res.data.map(n => ({
            id: String(n.id),
            title: n.headline,
            summary: n.summary,
            source: n.source,
            url: n.url,
            imageUrl: n.image,
            publishedAt: new Date(n.datetime * 1000),
            relatedSymbols: [],
        })),
        cached: res.cached,
        timestamp: res.timestamp,
    };
}

/* -----------------------------------------------------
   Company News (FREE)
----------------------------------------------------- */

export async function getCompanyNews(
    symbol: string
): Promise<ApiResponse<NewsItem[]>> {

    const today = new Date().toISOString().slice(0, 10);
    const weekAgo = new Date(Date.now() - 7 * 86400000)
        .toISOString()
        .slice(0, 10);

    const res = await makeRequest<FinnhubNews[]>(
        '/company-news',
        {
            symbol: symbol.toUpperCase(),
            from: weekAgo,
            to: today,
        },
        60_000
    );

    if (!Array.isArray(res.data)) {
        return { success: true, data: [], timestamp: res.timestamp };
    }

    return {
        success: true,
        data: res.data.map(n => ({
            id: String(n.id),
            title: n.headline,
            summary: n.summary,
            source: n.source,
            url: n.url,
            imageUrl: n.image,
            publishedAt: new Date(n.datetime * 1000),
            relatedSymbols: [symbol.toUpperCase()],
        })),
        cached: res.cached,
        timestamp: res.timestamp,
    };
}

/* -----------------------------------------------------
   Symbol Search (FREE)
----------------------------------------------------- */

export async function symbolLookup(
    query: string
): Promise<ApiResponse<Array<{ symbol: string; description: string; type: string }>>> {

    const res = await makeRequest<{
        result: Array<{ symbol: string; description: string; type: string }>;
    }>('/search', { q: query });

    return {
        success: true,
        data: res.data?.result ?? [],
        cached: res.cached,
        timestamp: res.timestamp,
    };
}

/* -----------------------------------------------------
   Export
----------------------------------------------------- */

export const finnhub = {
    getQuote,
    getCandles,
    getCompanyProfile,
    getMarketNews,
    getCompanyNews,
    symbolLookup,
};
