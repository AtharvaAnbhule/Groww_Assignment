export { store, type RootState, type AppDispatch } from './store';
export { ReduxProvider } from './provider';
export { useAppDispatch, useAppSelector } from './hooks';

// Dashboard slice
export {
    fetchDashboards,
    fetchDashboard,
    createDashboard,
    updateDashboard,
    deleteDashboard,
    setCurrentDashboard,
    clearError as clearDashboardError,
} from './slices/dashboardSlice';

// Widgets slice
export {
    fetchWidgets,
    createWidget,
    updateWidget,
    deleteWidget,
    updateWidgetLayout,
    updateMultipleLayouts,
    fetchWidgetData,
    setWidgets,
    setWidgetData,
    openConfigPanel,
    closeConfigPanel,
    updateLocalLayout,
    clearWidgetError,
} from './slices/widgetsSlice';

// UI slice
export {
    setTheme,
    toggleTheme,
    setSidebarState,
    toggleSidebar,
    openAddWidgetModal,
    closeAddWidgetModal,
    openDashboardSelector,
    closeDashboardSelector,
    openExportModal,
    closeExportModal,
    openImportModal,
    closeImportModal,
    addNotification,
    removeNotification,
    clearNotifications,
} from './slices/uiSlice';
