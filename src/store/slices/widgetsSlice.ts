import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Widget, CreateWidgetDto, UpdateWidgetDto, UpdateLayoutDto, WidgetLayout, WidgetApiConfig, WidgetDisplayConfig } from '@/types';

interface WidgetDataEntry {
    data: unknown;
    loading: boolean;
    error: string | null;
    lastUpdated: number;
}

interface WidgetsState {
    widgets: Widget[];
    widgetData: Record<string, WidgetDataEntry>;
    loading: boolean;
    error: string | null;
    configPanelWidgetId: string | null;
}

const initialState: WidgetsState = {
    widgets: [],
    widgetData: {},
    loading: false,
    error: null,
    configPanelWidgetId: null,
};

// Async thunks
export const fetchWidgets = createAsyncThunk(
    'widgets/fetchWidgets',
    async (dashboardId: string) => {
        try {
            const response = await fetch(`/api/widgets?dashboardId=${dashboardId}`);
            if (!response.ok) throw new Error('Failed to fetch widgets');
            const data = await response.json();
            // Sync to localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem(`widgets_${dashboardId}`, JSON.stringify(data));
            }
            return data;
        } catch (error) {
            // Fallback to localStorage
            if (typeof window !== 'undefined') {
                const localData = localStorage.getItem(`widgets_${dashboardId}`);
                if (localData) {
                    console.info('[Widgets] Recovered from localStorage after API failure');
                    return JSON.parse(localData);
                }
            }
            throw error;
        }
    }
);

export const createWidget = createAsyncThunk(
    'widgets/createWidget',
    async (data: CreateWidgetDto) => {
        try {
            const response = await fetch('/api/widgets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('Failed to create widget');
            return response.json();
        } catch (error) {
            console.error('[Widgets] Create failed, saving to local only:', error);
            // Mock local creation
            const mockWidget: Widget = {
                id: `local_widget_${Date.now()}`,
                type: data.type,
                title: data.title,
                dashboardId: data.dashboardId,
                apiConfig: {
                    provider: 'alpha_vantage',
                    endpoint: '',
                    fieldMappings: [],
                    ...data.apiConfig,
                } as WidgetApiConfig,
                displayConfig: (data.displayConfig || {}) as WidgetDisplayConfig,
                dataFormat: data.dataFormat || 'RAW',
                refreshInterval: data.refreshInterval || 60,
                isAutoRefresh: true,
                isVisible: true,
                createdAt: new Date(),
                updatedAt: new Date(),
                layout: {
                    id: `local_layout_${Date.now()}`,
                    x: data.layout?.x || 0,
                    y: data.layout?.y || 0,
                    w: data.layout?.w || 4,
                    h: data.layout?.h || 3,
                    minW: 2,
                    minH: 2,
                }
            };
            return mockWidget;
        }
    }
);

export const updateWidget = createAsyncThunk(
    'widgets/updateWidget',
    async ({ id, data }: { id: string; data: UpdateWidgetDto }) => {
        try {
            const response = await fetch(`/api/widgets/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('Failed to update widget');
            return response.json();
        } catch (error) {
            console.error('[Widgets] Update failed, local only:', error);
            return { id, ...data };
        }
    }
);

export const deleteWidget = createAsyncThunk(
    'widgets/deleteWidget',
    async (id: string) => {
        try {
            const response = await fetch(`/api/widgets/${id}`, {
                method: 'DELETE',
            });
            if (!response.ok) throw new Error('Failed to delete widget');
            return id;
        } catch (error) {
            console.error('[Widgets] Delete failed, local only:', error);
            return id;
        }
    }
);

export const updateWidgetLayout = createAsyncThunk(
    'widgets/updateWidgetLayout',
    async ({ widgetId, layout }: { widgetId: string; layout: UpdateLayoutDto }) => {
        try {
            const response = await fetch(`/api/widgets/${widgetId}/layout`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(layout),
            });
            if (!response.ok) throw new Error('Failed to update layout');
            return { widgetId, layout: await response.json() };
        } catch (error) {
            return { widgetId, layout };
        }
    }
);

export const updateMultipleLayouts = createAsyncThunk(
    'widgets/updateMultipleLayouts',
    async (layouts: Array<{ widgetId: string; layout: UpdateLayoutDto }>) => {
        try {
            const response = await fetch('/api/widgets/layouts', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ layouts }),
            });
            if (!response.ok) throw new Error('Failed to update layouts');
            return response.json();
        } catch (error) {
            return layouts.map(l => ({ id: l.widgetId, ...l.layout }));
        }
    }
);

export const fetchWidgetData = createAsyncThunk(
    'widgets/fetchWidgetData',
    async ({ widgetId, apiConfig }: { widgetId: string; apiConfig: Widget['apiConfig'] }) => {
        const response = await fetch('/api/finance/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(apiConfig),
        });
        if (!response.ok) throw new Error('Failed to fetch widget data');
        const data = await response.json();
        return { widgetId, data };
    }
);

const widgetsSlice = createSlice({
    name: 'widgets',
    initialState,
    reducers: {
        setWidgets: (state, action: PayloadAction<Widget[]>) => {
            state.widgets = action.payload;
        },
        setWidgetData: (
            state,
            action: PayloadAction<{ widgetId: string; data?: unknown; loading?: boolean; error?: string | null }>
        ) => {
            const { widgetId, data, loading, error } = action.payload;
            if (!state.widgetData[widgetId]) {
                state.widgetData[widgetId] = {
                    data: null,
                    loading: false,
                    error: null,
                    lastUpdated: 0,
                };
            }
            if (data !== undefined) {
                state.widgetData[widgetId].data = data;
                state.widgetData[widgetId].lastUpdated = Date.now();
            }
            if (loading !== undefined) {
                state.widgetData[widgetId].loading = loading;
            }
            if (error !== undefined) {
                state.widgetData[widgetId].error = error;
            }
        },
        openConfigPanel: (state, action: PayloadAction<string>) => {
            state.configPanelWidgetId = action.payload;
        },
        closeConfigPanel: (state) => {
            state.configPanelWidgetId = null;
        },
        updateLocalLayout: (
            state,
            action: PayloadAction<{ widgetId: string; layout: Partial<WidgetLayout> }>
        ) => {
            const widget = state.widgets.find((w) => w.id === action.payload.widgetId);
            if (widget && widget.layout) {
                widget.layout = { ...widget.layout, ...action.payload.layout };
            }
        },
        clearWidgetError: (state, action: PayloadAction<string>) => {
            if (state.widgetData[action.payload]) {
                state.widgetData[action.payload].error = null;
            }
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch widgets
            .addCase(fetchWidgets.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchWidgets.fulfilled, (state, action) => {
                state.loading = false;
                state.widgets = action.payload;
            })
            .addCase(fetchWidgets.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch widgets';
            })
            // Create widget
            .addCase(createWidget.fulfilled, (state, action) => {
                state.widgets.push(action.payload);
            })
            // Update widget
            .addCase(updateWidget.fulfilled, (state, action) => {
                const index = state.widgets.findIndex((w) => w.id === action.payload.id);
                if (index !== -1) {
                    state.widgets[index] = action.payload;
                }
            })
            // Delete widget
            .addCase(deleteWidget.fulfilled, (state, action) => {
                state.widgets = state.widgets.filter((w) => w.id !== action.payload);
                delete state.widgetData[action.payload];
            })
            // Update layout
            .addCase(updateWidgetLayout.fulfilled, (state, action) => {
                const widget = state.widgets.find((w) => w.id === action.payload.widgetId);
                if (widget) {
                    widget.layout = action.payload.layout;
                }
            })
            // Fetch widget data
            .addCase(fetchWidgetData.pending, (state, action) => {
                const widgetId = action.meta.arg.widgetId;
                if (!state.widgetData[widgetId]) {
                    state.widgetData[widgetId] = {
                        data: null,
                        loading: true,
                        error: null,
                        lastUpdated: 0,
                    };
                } else {
                    state.widgetData[widgetId].loading = true;
                    state.widgetData[widgetId].error = null;
                }
            })
            .addCase(fetchWidgetData.fulfilled, (state, action) => {
                const { widgetId, data } = action.payload;
                state.widgetData[widgetId] = {
                    data,
                    loading: false,
                    error: null,
                    lastUpdated: Date.now(),
                };
            })
            .addCase(fetchWidgetData.rejected, (state, action) => {
                const widgetId = action.meta.arg.widgetId;
                if (state.widgetData[widgetId]) {
                    state.widgetData[widgetId].loading = false;
                    state.widgetData[widgetId].error = action.error.message || 'Failed to fetch data';
                }
            });
    },
});

export const {
    setWidgets,
    setWidgetData,
    openConfigPanel,
    closeConfigPanel,
    updateLocalLayout,
    clearWidgetError,
} = widgetsSlice.actions;

export default widgetsSlice.reducer;
