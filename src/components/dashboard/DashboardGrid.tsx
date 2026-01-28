'use client';

import React, { useCallback, useEffect, useState, useMemo } from 'react';
import GridLayout, { Layout, WidthProvider } from 'react-grid-layout';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateMultipleLayouts, setWidgets, fetchWidgetData } from '@/store';
import { Widget } from '@/types';
import WidgetFactory from './WidgetFactory';
import { RootState } from '@/store/store';
import 'react-grid-layout/css/styles.css';

interface DashboardGridProps {
    widgets: Widget[];
}

const ResponsiveGridLayout = WidthProvider(GridLayout);

export default function DashboardGrid({ widgets }: DashboardGridProps) {
    const dispatch = useAppDispatch();
    const widgetsState = useAppSelector((state: RootState) => state.widgets);
    const widgetData = widgetsState.widgetData || {};
    const [mounted, setMounted] = useState(false);
    const [pendingSave, setPendingSave] = useState<Layout[] | null>(null);

    // Ensure component is mounted before rendering grid
    useEffect(() => {
        setMounted(true);
    }, []);

    // Fetch data for all widgets on mount
    useEffect(() => {
        widgets.forEach((widget) => {
            const { provider, endpoint, function: avFunction, symbol, symbols } = widget.apiConfig || {};
            const func = avFunction || endpoint;

            // Skip if missing provider or function
            if (!provider || !func) return;

            // Skip if symbol-based widget but no symbol provided
            const isPublicData = ['TOP_GAINERS_LOSERS', 'SYMBOL_SEARCH'].includes(func);
            const hasSymbol = (symbol && symbol.trim().length > 0) || (symbols && symbols.filter(s => s?.trim().length > 0).length > 0);

            if (!isPublicData && !hasSymbol) {
                console.warn(`Skipping fetch for widget ${widget.id}: Missing symbol`);
                return;
            }

            dispatch(fetchWidgetData({ widgetId: widget.id, apiConfig: widget.apiConfig }));
        });
    }, [widgets, dispatch]);

    // Auto-refresh setup
    useEffect(() => {
        const intervals: NodeJS.Timeout[] = [];

        widgets.forEach((widget) => {
            const { provider, endpoint, function: avFunction, symbol, symbols } = widget.apiConfig || {};
            const func = avFunction || endpoint;

            if (widget.isAutoRefresh && widget.refreshInterval > 0 && provider && func) {
                const isPublicData = ['TOP_GAINERS_LOSERS', 'SYMBOL_SEARCH'].includes(func);
                const hasSymbol = (symbol && symbol.trim().length > 0) || (symbols && symbols.filter(s => s?.trim().length > 0).length > 0);

                if (!isPublicData && !hasSymbol) return;

                const intervalId = setInterval(() => {
                    dispatch(fetchWidgetData({ widgetId: widget.id, apiConfig: widget.apiConfig }));
                }, widget.refreshInterval * 1000);
                intervals.push(intervalId);
            }
        });

        return () => {
            intervals.forEach(clearInterval);
        };
    }, [widgets, dispatch]);

    // Debounced save effect
    useEffect(() => {
        if (!pendingSave) return;

        const timer = setTimeout(() => {
            const layoutUpdates = pendingSave.map((layoutItem) => ({
                widgetId: layoutItem.i,
                layout: {
                    x: layoutItem.x,
                    y: layoutItem.y,
                    w: layoutItem.w,
                    h: layoutItem.h,
                },
            }));
            dispatch(updateMultipleLayouts(layoutUpdates));
            setPendingSave(null);
        }, 500);

        return () => clearTimeout(timer);
    }, [pendingSave, dispatch]);

    // Convert widgets to layouts for react-grid-layout
    const layout: Layout[] = useMemo(() =>
        widgets.map((widget) => ({
            i: widget.id,
            x: widget.layout?.x ?? 0,
            y: widget.layout?.y ?? 0,
            w: widget.layout?.w ?? 4,
            h: widget.layout?.h ?? 3,
            minW: widget.layout?.minW ?? 2,
            minH: widget.layout?.minH ?? 2,
            static: widget.layout?.static ?? false,
        })),
        [widgets]
    );

    const handleLayoutChange = useCallback((currentLayout: Layout[]) => {
        // Update local state immediately for smooth UX
        const updatedWidgets = widgets.map((widget) => {
            const layoutItem = currentLayout.find((l) => l.i === widget.id);
            if (layoutItem && widget.layout) {
                return {
                    ...widget,
                    layout: {
                        ...widget.layout,
                        x: layoutItem.x,
                        y: layoutItem.y,
                        w: layoutItem.w,
                        h: layoutItem.h,
                    },
                };
            }
            return widget;
        });

        dispatch(setWidgets(updatedWidgets));
        setPendingSave(currentLayout);
    }, [widgets, dispatch]);

    if (!mounted) {
        return (
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {widgets.map((widget) => (
                    <div
                        key={widget.id}
                        className="card animate-pulse"
                        style={{ height: 250, backgroundColor: 'var(--bg-card)' }}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="dashboard-grid">
            <ResponsiveGridLayout
                className="layout"
                layout={layout}
                cols={12}
                rowHeight={80}
                margin={[16, 16]}
                containerPadding={[16, 16]}
                onLayoutChange={handleLayoutChange}
                draggableHandle=".drag-handle"
                isResizable={true}
                isDraggable={true}
                useCSSTransforms={true}
            >
                {widgets.filter((w) => w.isVisible !== false).map((widget) => {
                    const data = widgetData[widget.id];
                    return (
                        <div key={widget.id} className="widget-container">
                            <WidgetFactory
                                widget={widget}
                                data={data?.data}
                                isLoading={data?.loading ?? false}
                                error={data?.error}
                            />
                        </div>
                    );
                })}
            </ResponsiveGridLayout>
        </div>
    );
}
