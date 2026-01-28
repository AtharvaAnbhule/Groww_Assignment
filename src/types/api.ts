// Financial API Response Types

// Alpha Vantage Types
export interface AlphaVantageQuote {
    'Global Quote': {
        '01. symbol': string;
        '02. open': string;
        '03. high': string;
        '04. low': string;
        '05. price': string;
        '06. volume': string;
        '07. latest trading day': string;
        '08. previous close': string;
        '09. change': string;
        '10. change percent': string;
    };
}

export interface AlphaVantageTimeSeries {
    'Meta Data': {
        '1. Information': string;
        '2. Symbol': string;
        '3. Last Refreshed': string;
        '4. Interval'?: string;
        '5. Output Size'?: string;
        '6. Time Zone': string;
    };
    [key: string]: Record<string, { // Time Series (xxx)
        '1. open': string;
        '2. high': string;
        '3. low': string;
        '4. close': string;
        '5. volume': string;
    }> | Record<string, string>;
}

export interface AlphaVantageCrypto {
    'Realtime Currency Exchange Rate': {
        '1. From_Currency Code': string;
        '2. From_Currency Name': string;
        '3. To_Currency Code': string;
        '4. To_Currency Name': string;
        '5. Exchange Rate': string;
        '6. Last Refreshed': string;
        '7. Time Zone': string;
        '8. Bid Price': string;
        '9. Ask Price': string;
    };
}

// Finnhub Types
export interface FinnhubQuote {
    c: number; // Current price
    d: number; // Change
    dp: number; // Percent change
    h: number; // High price of the day
    l: number; // Low price of the day
    o: number; // Open price of the day
    pc: number; // Previous close price
    t: number; // Timestamp
}

export interface FinnhubCandle {
    c: number[]; // Close prices
    h: number[]; // High prices
    l: number[]; // Low prices
    o: number[]; // Open prices
    s: string; // Status
    t: number[]; // Timestamps
    v: number[]; // Volume
}

export interface FinnhubMarketStatus {
    exchange: string;
    holiday: string | null;
    isOpen: boolean;
    session: string;
    timezone: string;
    t: number;
}

export interface FinnhubCompanyProfile {
    country: string;
    currency: string;
    exchange: string;
    finnhubIndustry: string;
    ipo: string;
    logo: string;
    marketCapitalization: number;
    name: string;
    phone: string;
    shareOutstanding: number;
    ticker: string;
    weburl: string;
}

export interface FinnhubNews {
    category: string;
    datetime: number;
    headline: string;
    id: number;
    image: string;
    related: string;
    source: string;
    summary: string;
    url: string;
}

// Normalized Data Types (Used by widgets)
export interface StockQuote {
    symbol: string;
    name?: string;
    price: number;
    change: number;
    changePercent: number;
    open: number;
    high: number;
    low: number;
    previousClose: number;
    volume: number;
    timestamp: Date;
}

export interface CandleData {
    date: Date;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export interface TimeSeriesData {
    date: Date;
    value: number;
    label?: string;
}

export interface MarketMover {
    symbol: string;
    name?: string;
    price: number;
    change: number;
    changePercent: number;
    volume: number;
}

export interface NewsItem {
    id: string;
    title: string;
    summary: string;
    source: string;
    url: string;
    imageUrl?: string;
    publishedAt: Date;
    relatedSymbols?: string[];
}

// API Request Types
export interface FinanceApiRequest {
    provider: 'alpha_vantage' | 'finnhub';
    endpoint: string;
    params: Record<string, string>;
}

// API Response wrapper
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    status?: number;
    cached?: boolean;
    timestamp: number;
}

// Cache entry
export interface CacheEntry<T> {
    data: T;
    expiry: number;
    provider: string;
    endpoint: string;
}

// Rate limit tracking
export interface RateLimitStatus {
    provider: string;
    remaining: number;
    reset: number;
    limit: number;
}
