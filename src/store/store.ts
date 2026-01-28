import { configureStore, Middleware, combineReducers } from '@reduxjs/toolkit';
import dashboardReducer from './slices/dashboardSlice';
import widgetsReducer from './slices/widgetsSlice';
import uiReducer from './slices/uiSlice';

const rootReducer = combineReducers({
    dashboard: dashboardReducer,
    widgets: widgetsReducer,
    ui: uiReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

// Persistence Middleware
const persistenceMiddleware: Middleware<{}, RootState> = (store) => (next) => (action) => {
    const result = next(action);
    if (typeof window !== 'undefined') {
        const state = store.getState();
        localStorage.setItem('finboard_persistent_state', JSON.stringify({
            dashboard: state.dashboard,
            widgets: {
                ...state.widgets,
                widgetData: {} // Don't persist live data
            }
        }));
    }
    return result;
};

// Load initial state
const loadState = (): Partial<RootState> | undefined => {
    if (typeof window === 'undefined') return undefined;
    try {
        const serializedState = localStorage.getItem('finboard_persistent_state');
        if (serializedState === null) return undefined;
        return JSON.parse(serializedState);
    } catch (err) {
        return undefined;
    }
};

export const store = configureStore({
    reducer: rootReducer,
    preloadedState: loadState(),
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['widgets/setWidgetData'],
                ignoredActionPaths: ['payload.timestamp', 'payload.lastDataFetch'],
                ignoredPaths: ['widgets.widgetData'],
            },
        }).concat(persistenceMiddleware),
    devTools: process.env.NODE_ENV !== 'production',
});

export type AppDispatch = typeof store.dispatch;
