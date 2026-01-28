import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Dashboard, CreateDashboardDto, UpdateDashboardDto } from '@/types';

interface DashboardState {
    dashboards: Dashboard[];
    currentDashboard: Dashboard | null;
    loading: boolean;
    error: string | null;
}

const initialState: DashboardState = {
    dashboards: [],
    currentDashboard: null,
    loading: false,
    error: null,
};

// Async thunks
export const fetchDashboards = createAsyncThunk(
    'dashboard/fetchDashboards',
    async (userId: string) => {
        try {
            const response = await fetch(`/api/dashboards?userId=${userId}`);
            if (!response.ok) {
                const errorData = await response.json();
                console.warn('[Dashboard] API fetch failed, falling back to localStorage:', errorData.details);
                throw new Error(errorData.details || 'Failed to fetch dashboards');
            }
            const data = await response.json();
            // Sync to localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem(`dashboards_${userId}`, JSON.stringify(data));
            }
            return data;
        } catch (error) {
            // Fallback to localStorage
            if (typeof window !== 'undefined') {
                const localData = localStorage.getItem(`dashboards_${userId}`);
                if (localData) {
                    console.info('[Dashboard] Recovered from localStorage after API failure');
                    return JSON.parse(localData);
                }
            }
            throw error;
        }
    }
);

export const fetchDashboard = createAsyncThunk(
    'dashboard/fetchDashboard',
    async (dashboardId: string) => {
        const response = await fetch(`/api/dashboards/${dashboardId}`);
        if (!response.ok) throw new Error('Failed to fetch dashboard');
        return response.json();
    }
);

export const createDashboard = createAsyncThunk(
    'dashboard/createDashboard',
    async ({ userId, data }: { userId: string; data: CreateDashboardDto }) => {
        try {
            const response = await fetch('/api/dashboards', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...data, userId }),
            });
            if (!response.ok) throw new Error('Failed to create dashboard');
            return response.json();
        } catch (error) {
            console.error('[Dashboard] Create failed, saving to local only:', error);
            // Mock local creation for offline mode
            const mockDashboard: Dashboard = {
                id: `local_${Date.now()}`,
                name: data.name,
                description: data.description || null,
                isDefault: data.isDefault || false,
                isTemplate: false,
                userId,
                widgets: [],
                createdAt: new Date(),
                updatedAt: new Date(),
            };
            return mockDashboard;
        }
    }
);

export const updateDashboard = createAsyncThunk(
    'dashboard/updateDashboard',
    async ({ id, data }: { id: string; data: UpdateDashboardDto }) => {
        try {
            const response = await fetch(`/api/dashboards/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('Failed to update dashboard');
            return response.json();
        } catch (error) {
            console.error('[Dashboard] Update failed, locally updated:', error);
            return { id, ...data } as any;
        }
    }
);

export const deleteDashboard = createAsyncThunk(
    'dashboard/deleteDashboard',
    async (id: string | number) => {
        try {
            const response = await fetch(`/api/dashboards/${id}`, {
                method: 'DELETE',
            });
            if (!response.ok) throw new Error('Failed to delete dashboard');
            return id;
        } catch (error) {
            console.error('[Dashboard] Delete failed, locally removed:', error);
            return id;
        }
    }
);

const dashboardSlice = createSlice({
    name: 'dashboard',
    initialState,
    reducers: {
        setCurrentDashboard: (state, action: PayloadAction<Dashboard | null>) => {
            state.currentDashboard = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch dashboards
            .addCase(fetchDashboards.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDashboards.fulfilled, (state, action) => {
                state.loading = false;
                state.dashboards = action.payload;
                // Set default dashboard as current if none selected
                if (!state.currentDashboard && action.payload.length > 0) {
                    const defaultDashboard = action.payload.find((d: Dashboard) => d.isDefault) || action.payload[0];
                    state.currentDashboard = defaultDashboard;
                }
            })
            .addCase(fetchDashboards.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch dashboards';
            })
            // Fetch single dashboard
            .addCase(fetchDashboard.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDashboard.fulfilled, (state, action) => {
                state.loading = false;
                state.currentDashboard = action.payload;
            })
            .addCase(fetchDashboard.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch dashboard';
            })
            // Create dashboard
            .addCase(createDashboard.fulfilled, (state, action) => {
                state.dashboards.push(action.payload);
                state.currentDashboard = action.payload;
            })
            // Update dashboard
            .addCase(updateDashboard.fulfilled, (state, action) => {
                const index = state.dashboards.findIndex((d) => d.id === action.payload.id);
                if (index !== -1) {
                    state.dashboards[index] = action.payload;
                }
                if (state.currentDashboard?.id === action.payload.id) {
                    state.currentDashboard = action.payload;
                }
            })
            // Delete dashboard
            .addCase(deleteDashboard.fulfilled, (state, action) => {
                state.dashboards = state.dashboards.filter((d) => d.id !== action.payload);
                if (state.currentDashboard?.id === action.payload) {
                    state.currentDashboard = state.dashboards[0] || null;
                }
            });
    },
});

export const { setCurrentDashboard, clearError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
