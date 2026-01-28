// Widget Types
export type WidgetType =
    | 'CHART_LINE'
    | 'CHART_CANDLESTICK'
    | 'CHART_AREA'
    | 'TABLE'
    | 'FINANCE_CARD'
    | 'WATCHLIST'
    | 'MARKET_GAINERS'
    | 'MARKET_LOSERS'
    | 'PERFORMANCE_METRICS'
    | 'NEWS_FEED'
    | 'PORTFOLIO_SUMMARY';

// Data Format Types
export type DataFormat =
    | 'CURRENCY_USD'
    | 'CURRENCY_EUR'
    | 'CURRENCY_GBP'
    | 'CURRENCY_INR'
    | 'PERCENTAGE'
    | 'NUMBER'
    | 'NUMBER_COMPACT'
    | 'RAW';

// API Configuration for a widget
export interface WidgetApiConfig {
    provider: 'alpha_vantage' | 'finnhub' | 'custom';
    endpoint: string;
    symbol?: string;
    symbols?: string[];
    function?: string; // For Alpha Vantage
    interval?: string; // 1min, 5min, 15min, 30min, 60min, daily, weekly, monthly
    fieldMappings: FieldMapping[];
    customHeaders?: Record<string, string>;
}

// Field mapping for API response to widget data
export interface FieldMapping {
    sourcePath: string; // JSON path in API response
    targetField: string; // Field name in widget
    label?: string; // Display label
    format?: DataFormat;
}

// Display configuration for a widget
export interface WidgetDisplayConfig {
    // Chart specific
    chartType?: 'line' | 'candlestick' | 'area' | 'bar';
    showLegend?: boolean;
    showGrid?: boolean;
    colors?: string[];
    yAxisLabel?: string;
    xAxisLabel?: string;

    // Table specific
    columns?: TableColumn[];
    pageSize?: number;
    showSearch?: boolean;
    showFilters?: boolean;
    sortable?: boolean;

    // Card specific
    showSparkline?: boolean;
    showChange?: boolean;
    showVolume?: boolean;
    compactMode?: boolean;

    // General
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
}

// Table column configuration
export interface TableColumn {
    key: string;
    label: string;
    sortable?: boolean;
    filterable?: boolean;
    format?: DataFormat;
    width?: number;
}

// Widget Layout
export interface WidgetLayout {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    minH?: number;
    maxW?: number;
    maxH?: number;
    static?: boolean;
}

// Full Widget with all relations
export interface Widget {
    id: string;
    type: WidgetType;
    title: string;
    apiConfig: WidgetApiConfig;
    displayConfig: WidgetDisplayConfig;
    dataFormat: DataFormat;
    refreshInterval: number;
    isAutoRefresh: boolean;
    isVisible: boolean;
    lastDataFetch?: Date | null;
    lastError?: string | null;
    dashboardId: string;
    layout?: WidgetLayout | null;
    createdAt: Date;
    updatedAt: Date;
}

// Dashboard
export interface Dashboard {
    id: string;
    name: string;
    description?: string | null;
    isDefault: boolean;
    isTemplate: boolean;
    templateCategory?: string | null;
    userId: string;
    widgets: Widget[];
    createdAt: Date;
    updatedAt: Date;
}

// User
export interface User {
    id: string;
    email: string;
    name?: string | null;
    avatarUrl?: string | null;
    dashboards: Dashboard[];
    createdAt: Date;
    updatedAt: Date;
}

// Widget data state
export interface WidgetData {
    widgetId: string;
    data: unknown;
    loading: boolean;
    error?: string | null;
    lastUpdated?: Date;
}

// Create/Update DTOs
export interface CreateWidgetDto {
    type: WidgetType;
    title: string;
    dashboardId: string;
    apiConfig?: Partial<WidgetApiConfig>;
    displayConfig?: Partial<WidgetDisplayConfig>;
    dataFormat?: DataFormat;
    refreshInterval?: number;
    layout?: Partial<WidgetLayout>;
}

export interface UpdateWidgetDto {
    title?: string;
    apiConfig?: Partial<WidgetApiConfig>;
    displayConfig?: Partial<WidgetDisplayConfig>;
    dataFormat?: DataFormat;
    refreshInterval?: number;
    isAutoRefresh?: boolean;
    isVisible?: boolean;
}

export interface UpdateLayoutDto {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface CreateDashboardDto {
    name: string;
    description?: string;
    isDefault?: boolean;
}

export interface UpdateDashboardDto {
    name?: string;
    description?: string;
    isDefault?: boolean;
}

// Dashboard template
export interface DashboardTemplate {
    id: string;
    name: string;
    description?: string | null;
    category: string;
    thumbnail?: string | null;
    config: {
        widgets: Array<Omit<CreateWidgetDto, 'dashboardId'>>;
    };
    isActive: boolean;
    usageCount: number;
    createdAt: Date;
    updatedAt: Date;
}

// Export/Import format
export interface DashboardExport {
    version: string;
    exportedAt: string;
    dashboard: {
        name: string;
        description?: string;
    };
    widgets: Array<{
        type: WidgetType;
        title: string;
        apiConfig: WidgetApiConfig;
        displayConfig: WidgetDisplayConfig;
        dataFormat: DataFormat;
        refreshInterval: number;
        layout: WidgetLayout;
    }>;
}
