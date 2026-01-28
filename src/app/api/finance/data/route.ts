import { NextRequest, NextResponse } from 'next/server';
import { alphaVantage, finnhub } from '@/lib/finance';

// POST /api/finance/data - Fetch data from financial APIs
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { provider, endpoint, symbol, symbols, function: avFunction, interval } = body;

        if (!provider) {
            return NextResponse.json(
                { error: 'provider is required' },
                { status: 400 }
            );
        }

        let result;

        if (provider === 'alpha_vantage') {
            // Normalize endpoint/function names
            let func = avFunction || (endpoint as string);
            if (func === 'candles') func = 'TIME_SERIES_DAILY';
            if (func === 'quote') func = 'GLOBAL_QUOTE';

            if (!func) {
                return NextResponse.json(
                    { error: 'Alpha Vantage function or endpoint is required' },
                    { status: 400 }
                );
            }

            result = await handleAlphaVantage(func, symbol, interval, symbols, body);
        } else if (provider === 'finnhub') {
            result = await handleFinnhub(endpoint as string, symbol, symbols);
        } else {
            return NextResponse.json(
                { error: 'Invalid provider. Use alpha_vantage or finnhub' },
                { status: 400 }
            );
        }

        if (!result || !result.success) {
            const errorMsg = result && (result as any).error ? (result as any).error : 'Failed to fetch data';
            const statusCode = result && (result as any).status ? (result as any).status : 400;
            console.error(`API Error (${provider}):`, errorMsg);
            return NextResponse.json(
                { error: errorMsg },
                { status: statusCode }
            );
        }

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching finance data:', error);
        return NextResponse.json(
            { error: 'Failed to fetch finance data' },
            { status: 500 }
        );
    }
}

async function handleAlphaVantage(
    func: string,
    symbol?: string,
    interval?: string,
    symbols?: string[],
    body: any = {}
) {
    const isPublicData = ['TOP_GAINERS_LOSERS', 'SYMBOL_SEARCH'].includes(func);
    const hasSymbol = typeof symbol === 'string' && symbol.trim().length > 0;
    const hasSymbols = Array.isArray(symbols) && symbols.filter(s => typeof s === 'string' && s.trim().length > 0).length > 0;

    if (!isPublicData && !hasSymbol && !hasSymbols) {
        return {
            success: false,
            error: `Symbol or symbols are required for function: ${func}`,
            status: 400,
            timestamp: Date.now()
        };
    }

    switch (func) {
        case 'GLOBAL_QUOTE':
            return alphaVantage.getQuote(symbol!);
        case 'TIME_SERIES_INTRADAY':
            return alphaVantage.getIntraday(
                symbol!,
                (interval as '1min' | '5min' | '15min' | '30min' | '60min') || '5min'
            );
        case 'TIME_SERIES_DAILY':
            return alphaVantage.getDaily(symbol!);
        case 'SYMBOL_SEARCH':
            // Alpha Vantage uses 'keywords' but we might receive it as 'symbol' from frontend
            return alphaVantage.searchSymbols(symbol || (body.keywords as string) || '');
        case 'TOP_GAINERS_LOSERS':
            return alphaVantage.getTopMovers();
        case 'BATCH_QUOTES':
            if (!symbols || !Array.isArray(symbols)) {
                return { success: false, error: 'Symbols array is required', timestamp: Date.now() };
            }
            const cleanSymbols = symbols.filter(s => s?.trim().length > 0);
            if (cleanSymbols.length === 0) {
                return { success: false, error: 'At least one valid symbol is required', timestamp: Date.now() };
            }
            // Emulate batch by mapping requests
            const quotes = await Promise.all(
                cleanSymbols.slice(0, 5).map((s) => alphaVantage.getQuote(s))
            );
            return {
                success: true,
                data: quotes.filter((q) => q.success).map((q) => q.data),
                timestamp: Date.now(),
            };
        default:
            // For any other function, use the generic request with provided symbol
            return alphaVantage.genericRequest(func, symbol ? { symbol } : {});
    }
}

async function handleFinnhub(
    endpoint: string,
    symbol?: string,
    symbols?: string[]
) {
    switch (endpoint) {
        case 'quote':
            if (!symbol) return { success: false, error: 'Symbol is required', timestamp: Date.now() };
            return finnhub.getQuote(symbol);
        case 'candles':
            if (!symbol) return { success: false, error: 'Symbol is required', timestamp: Date.now() };
            return finnhub.getCandles(symbol);
        case 'profile':
            if (!symbol) return { success: false, error: 'Symbol is required', timestamp: Date.now() };
            return finnhub.getCompanyProfile(symbol);
        case 'market-news':
            return finnhub.getMarketNews();
        case 'company-news':
            if (!symbol) return { success: false, error: 'Symbol is required', timestamp: Date.now() };
            return finnhub.getCompanyNews(symbol);
        case 'search':
            if (!symbol) return { success: false, error: 'Query is required', timestamp: Date.now() };
            return finnhub.symbolLookup(symbol);
        case 'batch-quotes':
            if (!symbols || !Array.isArray(symbols)) {
                return { success: false, error: 'Symbols array is required', timestamp: Date.now() };
            }
            const quotes = await Promise.all(
                symbols.map((s) => finnhub.getQuote(s))
            );
            return {
                success: true,
                data: quotes.filter((q) => q.success).map((q) => q.data),
                timestamp: Date.now(),
            };
        default:
            return { success: false, error: `Unknown endpoint: ${endpoint}`, timestamp: Date.now() };
    }
}

// GET endpoint for simple queries
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const provider = searchParams.get('provider');
    const symbol = searchParams.get('symbol');
    const endpoint = searchParams.get('endpoint');
    const func = searchParams.get('function'); // This 'func' is not used for Alpha Vantage in GET

    if (!provider) {
        return NextResponse.json(
            { error: 'provider is required' },
            { status: 400 }
        );
    }

    if (!symbol) {
        return NextResponse.json(
            { error: 'symbol is required' },
            { status: 400 }
        );
    }

    let result;

    if (provider === 'alpha_vantage') {
        // For GET, we'll assume 'quote' as the default if no specific function is provided
        // or if endpoint is 'quote'
        let avFunctionToCall = func || endpoint || 'GLOBAL_QUOTE';

        // Ensure symbol is valid before calling Alpha Vantage
        if (typeof symbol !== 'string' || symbol.trim().length === 0) {
            return NextResponse.json(
                { error: 'Invalid symbol provided for Alpha Vantage' },
                { status: 400 }
            );
        }

        // Re-use handleAlphaVantage for consistency
        result = await handleAlphaVantage(avFunctionToCall, symbol);
    } else if (provider === 'finnhub') {
        if (endpoint === 'candles') {
            result = await finnhub.getCandles(symbol);
        } else {
            result = await finnhub.getQuote(symbol);
        }
    } else {
        return NextResponse.json(
            { error: 'Invalid provider' },
            { status: 400 }
        );
    }

    return NextResponse.json(result);
}
