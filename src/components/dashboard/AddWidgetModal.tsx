'use client';

import React, { useState } from 'react';
import { X, Play, Target, Check as CheckIcon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { closeAddWidgetModal } from '@/store';
import { createWidget } from '@/store/slices/widgetsSlice';
import { Modal, Button, Input, Select, JsonExplorer } from '@/components/ui';
import { WIDGET_TYPE_CONFIG } from './WidgetFactory';
import { WidgetType, FieldMapping } from '@/types';
import { cn } from '@/lib/utils';
import { RootState } from '@/store/store';

const WIDGET_TYPES = Object.entries(WIDGET_TYPE_CONFIG).map(([type, config]) => ({
    type: type as WidgetType,
    ...config,
}));

const PROVIDER_OPTIONS = [
    { value: 'finnhub', label: 'Finnhub' },
    { value: 'alpha_vantage', label: 'Alpha Vantage' },
];

const DATA_FORMAT_OPTIONS = [
    { value: 'CURRENCY_USD', label: 'Currency (USD)' },
    { value: 'CURRENCY_EUR', label: 'Currency (EUR)' },
    { value: 'CURRENCY_GBP', label: 'Currency (GBP)' },
    { value: 'CURRENCY_INR', label: 'Currency (INR)' },
    { value: 'PERCENTAGE', label: 'Percentage' },
    { value: 'NUMBER', label: 'Number' },
    { value: 'NUMBER_COMPACT', label: 'Compact Number' },
    { value: 'RAW', label: 'Raw' },
];

export default function AddWidgetModal() {
    const dispatch = useAppDispatch();
    const { isAddWidgetModalOpen } = useAppSelector((state: RootState) => state.ui);
    const { currentDashboard } = useAppSelector((state: RootState) => state.dashboard);

    const [step, setStep] = useState<'type' | 'config'>('type');
    const [selectedType, setSelectedType] = useState<WidgetType | null>(null);
    const [title, setTitle] = useState('');
    const [symbol, setSymbol] = useState('');
    const [provider, setProvider] = useState('finnhub');
    const [refreshInterval, setRefreshInterval] = useState('60');
    const [dataFormat, setDataFormat] = useState('CURRENCY_USD');
    const [customFunction, setCustomFunction] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Dynamic Field Mapping state
    const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>([]);
    const [apiResponse, setApiResponse] = useState<unknown | null>(null);
    const [isTestingApi, setIsTestingApi] = useState(false);
    const [activeTargetField, setActiveTargetField] = useState<string | null>(null);

    const handleClose = () => {
        dispatch(closeAddWidgetModal());
        resetForm();
    };

    const resetForm = () => {
        setStep('type');
        setSelectedType(null);
        setTitle('');
        setSymbol('');
        setProvider('finnhub');
        setRefreshInterval('60');
        setDataFormat('CURRENCY_USD');
        setCustomFunction('');
        setFieldMappings([]);
        setApiResponse(null);
        setActiveTargetField(null);
    };

    const handleSelectType = (type: WidgetType) => {
        setSelectedType(type);
        setTitle(WIDGET_TYPE_CONFIG[type].label);
        setStep('config');
    };

    const handleTestApi = async () => {
        setIsTestingApi(true);
        setApiResponse(null);
        try {
            // Build API config for testing
            const apiConfig: Record<string, unknown> = { provider };
            if (symbol) apiConfig.symbol = symbol.toUpperCase();
            if (customFunction) apiConfig.function = customFunction;
            else if (selectedType) {
                if (provider === 'alpha_vantage') {
                    apiConfig.function = selectedType.includes('CHART') ? 'TIME_SERIES_DAILY' : 'GLOBAL_QUOTE';
                } else {
                    apiConfig.endpoint = selectedType.includes('CHART') ? 'candles' : 'quote';
                }
            }

            const response = await fetch('/api/finance/data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(apiConfig),
            });

            if (!response.ok) throw new Error('API request failed');
            const result = await response.json();
            setApiResponse(result);
        } catch (error) {
            console.error('API Test failed:', error);
        } finally {
            setIsTestingApi(false);
        }
    };

    const handleSelectPath = (path: string) => {
        if (!activeTargetField) return;

        setFieldMappings(prev => {
            const filtered = prev.filter(m => m.targetField !== activeTargetField);
            return [...filtered, {
                sourcePath: path,
                targetField: activeTargetField,
                label: activeTargetField.charAt(0).toUpperCase() + activeTargetField.slice(1)
            }];
        });
        setActiveTargetField(null);
    };

    const handleSubmit = async () => {
        if (!currentDashboard || !selectedType) return;

        setIsSubmitting(true);

        try {
            const config = WIDGET_TYPE_CONFIG[selectedType];

            // Build API config based on widget type and provider
            const apiConfig: Record<string, unknown> = {
                provider,
            };

            if (['MARKET_GAINERS', 'MARKET_LOSERS'].includes(selectedType)) {
                if (provider === 'alpha_vantage') {
                    apiConfig.function = 'TOP_GAINERS_LOSERS';
                } else {
                    apiConfig.endpoint = 'market-news';
                }
            } else if (symbol) {
                if (['WATCHLIST', 'TABLE'].includes(selectedType)) {
                    apiConfig.symbols = symbol.split(',').map((s) => s.trim().toUpperCase());
                    apiConfig.endpoint = provider === 'finnhub' ? 'batch-quotes' : 'BATCH_QUOTES';
                } else {
                    apiConfig.symbol = symbol.toUpperCase();
                    if (provider === 'alpha_vantage') {
                        apiConfig.function = customFunction || (selectedType.includes('CHART') ? 'TIME_SERIES_DAILY' : 'GLOBAL_QUOTE');
                        apiConfig.interval = '5min';
                    } else {
                        apiConfig.endpoint = selectedType.includes('CHART') ? 'candles' : 'quote';
                    }
                }
            } else if (!['PERFORMANCE_METRICS', 'NEWS_FEED', 'PORTFOLIO_SUMMARY'].includes(selectedType)) {
                // If Alpha Vantage and custom function provided, we might not need a symbol for some endpoints
                if (provider === 'alpha_vantage' && customFunction) {
                    apiConfig.function = customFunction;
                } else {
                    throw new Error('Symbol is required for this widget type');
                }
            }

            await dispatch(
                createWidget({
                    type: selectedType,
                    title: title || config.label,
                    dashboardId: currentDashboard.id,
                    apiConfig: { ...apiConfig, fieldMappings } as any,
                    displayConfig: config.defaultConfig.displayConfig,
                    dataFormat: dataFormat as any,
                    refreshInterval: parseInt(refreshInterval) || 60,
                })
            ).unwrap();

            handleClose();
        } catch (error) {
            console.error('Failed to create widget:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isAddWidgetModalOpen}
            onClose={handleClose}
            title={step === 'type' ? 'Add Widget' : 'Configure Widget'}
            description={
                step === 'type'
                    ? 'Choose a widget type to add to your dashboard'
                    : 'Configure your widget settings'
            }
            size="lg"
        >
            {step === 'type' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {WIDGET_TYPES.map((widget) => (
                        <button
                            key={widget.type}
                            onClick={() => handleSelectType(widget.type)}
                            className="flex flex-col items-center gap-2 p-4 rounded-lg border transition-all hover:border-accent-blue hover:bg-dark-bg-hover"
                            style={{
                                borderColor: 'var(--border-color)',
                                backgroundColor: 'var(--bg-secondary)'
                            }}
                        >
                            <span className="text-2xl">{widget.icon}</span>
                            <span
                                className="text-sm font-medium text-center"
                                style={{ color: 'var(--text-primary)' }}
                            >
                                {widget.label}
                            </span>
                            <span
                                className="text-xs text-center"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                {widget.description}
                            </span>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Widget type indicator */}
                    <div
                        className="flex items-center gap-3 p-3 rounded-lg"
                        style={{ backgroundColor: 'var(--bg-secondary)' }}
                    >
                        <span className="text-2xl">
                            {selectedType && WIDGET_TYPE_CONFIG[selectedType].icon}
                        </span>
                        <div>
                            <p
                                className="font-medium"
                                style={{ color: 'var(--text-primary)' }}
                            >
                                {selectedType && WIDGET_TYPE_CONFIG[selectedType].label}
                            </p>
                            <p
                                className="text-xs"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                {selectedType && WIDGET_TYPE_CONFIG[selectedType].description}
                            </p>
                        </div>
                    </div>

                    {/* Title */}
                    <Input
                        label="Widget Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Apple Stock Price"
                    />

                    {/* Symbol input */}
                    {selectedType && !['PERFORMANCE_METRICS', 'NEWS_FEED', 'PORTFOLIO_SUMMARY'].includes(selectedType) && (
                        <Input
                            label={
                                ['WATCHLIST', 'MARKET_GAINERS', 'MARKET_LOSERS', 'TABLE'].includes(selectedType)
                                    ? 'Symbols (comma separated)'
                                    : 'Symbol'
                            }
                            value={symbol}
                            onChange={(e) => setSymbol(e.target.value)}
                            placeholder={
                                ['WATCHLIST', 'MARKET_GAINERS', 'MARKET_LOSERS', 'TABLE'].includes(selectedType)
                                    ? 'AAPL, GOOGL, MSFT'
                                    : 'AAPL'
                            }
                            hint="Enter stock ticker symbols"
                        />
                    )}

                    {/* Provider */}
                    <Select
                        label="Data Provider"
                        value={provider}
                        onChange={(e) => setProvider(e.target.value)}
                        options={PROVIDER_OPTIONS}
                    />

                    {/* Alpha Vantage Function (Manual Override) */}
                    {provider === 'alpha_vantage' && (
                        <Input
                            label="Alpha Vantage Function (Optional)"
                            value={customFunction}
                            onChange={(e) => setCustomFunction(e.target.value)}
                            placeholder="e.g., TIME_SERIES_WEEKLY, OVERVIEW"
                            hint="Overrides the default function for this widget type"
                        />
                    )}

                    {/* Refresh interval */}
                    <div>
                        <label
                            className="block text-sm font-medium mb-1.5"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            Refresh Interval: {refreshInterval}s
                        </label>
                        <input
                            type="range"
                            min="5"
                            max="300"
                            step="5"
                            value={refreshInterval}
                            onChange={(e) => setRefreshInterval(e.target.value)}
                            className="w-full"
                        />
                        <div
                            className="flex justify-between text-xs mt-1"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            <span>5s</span>
                            <span>5min</span>
                        </div>
                    </div>

                    {/* Data format */}
                    <Select
                        label="Data Format"
                        value={dataFormat}
                        onChange={(e) => setDataFormat(e.target.value)}
                        options={DATA_FORMAT_OPTIONS}
                    />

                    {/* Field Mapping Section */}
                    <div className="pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                        <div className="flex items-center justify-between mb-4">
                            <h5 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                                Dynamic Data Mapping (Advanced)
                            </h5>
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={handleTestApi}
                                isLoading={isTestingApi}
                                icon={<Play className="w-3 h-3" />}
                            >
                                Test API & Explore
                            </Button>
                        </div>

                        {!!apiResponse && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                            1. Select Target Field
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {['price', 'change', 'changePercent', 'open', 'high', 'low', 'volume'].map(field => {
                                                const mapping = fieldMappings.find(m => m.targetField === field);
                                                return (
                                                    <button
                                                        key={field}
                                                        onClick={() => setActiveTargetField(field)}
                                                        className={cn(
                                                            "px-2 py-1 rounded text-[10px] font-medium transition-all flex items-center gap-1",
                                                            activeTargetField === field
                                                                ? "bg-accent-blue text-white shadow-lg shadow-accent-blue/20"
                                                                : "bg-dark-bg-hover text-text-secondary border border-transparent hover:border-accent-blue/50"
                                                        )}
                                                    >
                                                        {mapping && <CheckIcon className="w-2.5 h-2.5" />}
                                                        {field}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                            2. Click field in JSON
                                        </label>
                                        <div className="text-[10px] p-2 rounded bg-dark-bg-hover border border-border-color min-h-[60px] flex items-center justify-center italic">
                                            {activeTargetField ? (
                                                <span className="text-accent-blue">Select path for "{activeTargetField}" below</span>
                                            ) : (
                                                <span>Pick a field on the left first</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="border rounded-lg overflow-hidden" style={{ borderColor: 'var(--border-color)' }}>
                                    <div className="bg-dark-bg-hover px-3 py-1.5 text-xs font-medium border-b" style={{ borderColor: 'var(--border-color)' }}>
                                        JSON Explorer
                                    </div>
                                    <div className="max-h-[300px] overflow-auto">
                                        <JsonExplorer
                                            data={apiResponse}
                                            onSelectPath={handleSelectPath}
                                            selectedPaths={fieldMappings.map(m => m.sourcePath)}
                                        />
                                    </div>
                                </div>

                                {fieldMappings.length > 0 && (
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                            Active Mappings
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {fieldMappings.map(mapping => (
                                                <div
                                                    key={mapping.targetField}
                                                    className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-accent-green/10 border border-accent-green/20 text-[10px]"
                                                >
                                                    <span className="font-bold text-accent-green">{mapping.targetField}</span>
                                                    <span className="opacity-50">←</span>
                                                    <span className="font-mono text-text-muted">{mapping.sourcePath}</span>
                                                    <button
                                                        onClick={() => setFieldMappings(prev => prev.filter(m => m.targetField !== mapping.targetField))}
                                                        className="hover:text-accent-red"
                                                    >
                                                        <X className="w-2.5 h-2.5" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex justify-between pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                        <Button variant="ghost" onClick={() => setStep('type')}>
                            Back
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleSubmit}
                            isLoading={isSubmitting}
                            disabled={!title}
                        >
                            Add Widget
                        </Button>
                    </div>
                </div>
            )}
        </Modal>
    );
}
