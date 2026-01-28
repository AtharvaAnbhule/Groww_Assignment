import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type Theme = 'dark' | 'light';
type SidebarState = 'expanded' | 'collapsed';

interface UIState {
    theme: Theme;
    sidebarState: SidebarState;
    isAddWidgetModalOpen: boolean;
    isDashboardSelectorOpen: boolean;
    isExportModalOpen: boolean;
    isImportModalOpen: boolean;
    notifications: Notification[];
}

interface Notification {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message?: string;
    duration?: number;
}

const initialState: UIState = {
    theme: 'dark',
    sidebarState: 'expanded',
    isAddWidgetModalOpen: false,
    isDashboardSelectorOpen: false,
    isExportModalOpen: false,
    isImportModalOpen: false,
    notifications: [],
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setTheme: (state, action: PayloadAction<Theme>) => {
            state.theme = action.payload;
            // Persist to localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('finboard-theme', action.payload);
                document.documentElement.classList.toggle('dark', action.payload === 'dark');
                document.documentElement.classList.toggle('light', action.payload === 'light');
            }
        },
        toggleTheme: (state) => {
            const newTheme = state.theme === 'dark' ? 'light' : 'dark';
            state.theme = newTheme;
            if (typeof window !== 'undefined') {
                localStorage.setItem('finboard-theme', newTheme);
                document.documentElement.classList.toggle('dark', newTheme === 'dark');
                document.documentElement.classList.toggle('light', newTheme === 'light');
            }
        },
        setSidebarState: (state, action: PayloadAction<SidebarState>) => {
            state.sidebarState = action.payload;
        },
        toggleSidebar: (state) => {
            state.sidebarState = state.sidebarState === 'expanded' ? 'collapsed' : 'expanded';
        },
        openAddWidgetModal: (state) => {
            state.isAddWidgetModalOpen = true;
        },
        closeAddWidgetModal: (state) => {
            state.isAddWidgetModalOpen = false;
        },
        openDashboardSelector: (state) => {
            state.isDashboardSelectorOpen = true;
        },
        closeDashboardSelector: (state) => {
            state.isDashboardSelectorOpen = false;
        },
        openExportModal: (state) => {
            state.isExportModalOpen = true;
        },
        closeExportModal: (state) => {
            state.isExportModalOpen = false;
        },
        openImportModal: (state) => {
            state.isImportModalOpen = true;
        },
        closeImportModal: (state) => {
            state.isImportModalOpen = false;
        },
        addNotification: (state, action: PayloadAction<Omit<Notification, 'id'>>) => {
            const id = Date.now().toString();
            state.notifications.push({ ...action.payload, id });
        },
        removeNotification: (state, action: PayloadAction<string>) => {
            state.notifications = state.notifications.filter((n) => n.id !== action.payload);
        },
        clearNotifications: (state) => {
            state.notifications = [];
        },
    },
});

export const {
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
} = uiSlice.actions;

export default uiSlice.reducer;
