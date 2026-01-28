'use client';

import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { closeConfigPanel, updateWidget } from '@/store';
import { Modal, Button, Input, Select, JsonExplorer } from '@/components/ui';
import { RootState } from '@/store/store';
import { DataFormat, FieldMapping, WidgetApiConfig } from '@/types';
import { Play, Target, Check as CheckIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';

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

export default function WidgetConfigModal() {
    const dispatch = useAppDispatch();
    const { configPanelWidgetId } = useAppSelector((state: RootState) => state.widgets);
    const { widgets } = useAppSelector((state: RootState) => state.widgets);

    const widget = widgets.find(w => w.id === configPanelWidgetId);

    const [title, setTitle] = useState('');
    const [refreshInterval, setRefreshInterval] = useState(60);
    const [dataFormat, setDataFormat] = useState<DataFormat>('RAW');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Field Mapping state (shared logic with AddWidgetModal)
    const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>([]);
    const [apiResponse, setApiResponse] = useState<unknown | null>(null);
    const [isTestingApi, setIsTestingApi] = useState(false);
    const [activeTargetField, setActiveTargetField] = useState<string | null>(null);

    useEffect(() => {
        if (widget) {
            setTitle(widget.title);
            setRefreshInterval(widget.refreshInterval);
            setDataFormat(widget.dataFormat as DataFormat);
            setFieldMappings(widget.apiConfig?.fieldMappings || []);
        }
    }, [widget]);

    const handleTestApi = async () => {
        if (!widget) return;
        setIsTestingApi(true);
        setApiResponse(null);
        try {
            const response = await fetch('/api/finance/data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(widget.apiConfig),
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

    const handleClose = () => {
        dispatch(closeConfigPanel());
    };

    const handleSubmit = async () => {
        if (!widget) return;

        setIsSubmitting(true);
        try {
            await dispatch(
                updateWidget({
                    id: widget.id,
                    data: {
                        title,
                        refreshInterval,
                        dataFormat,
                        apiConfig: {
                            ...widget.apiConfig,
                            fieldMappings
                        } as any
                    },
                })
            ).unwrap();
            handleClose();
        } catch (error) {
            console.error('Failed to update widget:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!widget) return null;

    return (
        <Modal
            isOpen={!!configPanelWidgetId}
            onClose={handleClose}
            title="Configure Widget"
            description={`Editing ${widget.title}`}
            size="md"
        >
            <div className="space-y-4">
                <Input
                    label="Widget Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <div>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                        Refresh Interval (seconds): {refreshInterval}s
                    </label>
                    <input
                        type="range"
                        min="5"
                        max="300"
                        step="5"
                        value={refreshInterval}
                        onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                        className="w-full"
                    />
                </div>

                <Select
                    label="Data Format"
                    value={dataFormat}
                    onChange={(e) => setDataFormat(e.target.value as DataFormat)}
                    options={DATA_FORMAT_OPTIONS}
                />

                {/* Field Mapping Section (Copied from AddWidgetModal with slight tweaks) */}
                <div className="pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <div className="flex items-center justify-between mb-4">
                        <h5 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            Dynamic Data Mapping
                        </h5>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={handleTestApi}
                            isLoading={isTestingApi}
                            icon={<Play className="w-3 h-3" />}
                        >
                            Refetch & Map
                        </Button>
                    </div>

                    {!!apiResponse && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                        Target Field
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
                                                            ? "bg-accent-blue text-white shadow-lg"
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
                                <div className="space-y-2 text-[10px] p-2 rounded bg-dark-bg-hover border border-border-color flex items-center justify-center italic">
                                    {activeTargetField
                                        ? <span className="text-accent-blue font-medium">Click path for "{activeTargetField}" in JSON</span>
                                        : "Select target field on left"}
                                </div>
                            </div>

                            <div className="border rounded-lg overflow-hidden" style={{ borderColor: 'var(--border-color)' }}>
                                <div className="bg-dark-bg-hover px-3 py-1.5 text-xs font-medium border-b" style={{ borderColor: 'var(--border-color)' }}>
                                    Live API Response
                                </div>
                                <div className="max-h-[250px] overflow-auto">
                                    <JsonExplorer
                                        data={apiResponse}
                                        onSelectPath={handleSelectPath}
                                        selectedPaths={fieldMappings.map(m => m.sourcePath)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {fieldMappings.length > 0 && (
                        <div className="mt-4 space-y-2">
                            <div className="flex flex-wrap gap-2">
                                {fieldMappings.map(mapping => (
                                    <div
                                        key={mapping.targetField}
                                        className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-accent-green/10 border border-accent-green/20 text-[10px]"
                                    >
                                        <span className="font-bold text-accent-green">{mapping.targetField}</span>
                                        <span className="opacity-50 font-mono">{mapping.sourcePath}</span>
                                        <button
                                            onClick={() => setFieldMappings(prev => prev.filter(m => m.targetField !== mapping.targetField))}
                                            className="hover:text-accent-red ml-1"
                                        >
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <Button variant="ghost" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleSubmit}
                        isLoading={isSubmitting}
                    >
                        Save Changes
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
