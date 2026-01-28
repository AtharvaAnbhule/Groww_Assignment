'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Check, Trash2, LayoutDashboard } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
    closeDashboardSelector,
    setCurrentDashboard,
    createDashboard,
    deleteDashboard,
    fetchDashboards
} from '@/store';
import { Modal, Button, Input } from '@/components/ui';
import { Dashboard } from '@/types';

const DEMO_USER_ID = 'demo-user-001';

export default function DashboardSelector() {
    const dispatch = useAppDispatch();
    const { isDashboardSelectorOpen } = useAppSelector((state) => state.ui);
    const { dashboards, currentDashboard, loading } = useAppSelector((state) => state.dashboard);

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newName, setNewName] = useState('');
    const [newDescription, setNewDescription] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const handleClose = () => {
        dispatch(closeDashboardSelector());
        setShowCreateForm(false);
        setNewName('');
        setNewDescription('');
    };

    const handleSelectDashboard = (dashboard: Dashboard) => {
        dispatch(setCurrentDashboard(dashboard));
        handleClose();
    };

    const handleCreateDashboard = async () => {
        if (!newName.trim()) return;

        setIsCreating(true);
        try {
            await dispatch(
                createDashboard({
                    userId: DEMO_USER_ID,
                    data: {
                        name: newName.trim(),
                        description: newDescription.trim() || undefined,
                    },
                })
            ).unwrap();

            setShowCreateForm(false);
            setNewName('');
            setNewDescription('');
        } catch (error) {
            console.error('Failed to create dashboard:', error);
            alert(`Failed to create dashboard: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteDashboard = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (dashboards.length <= 1) {
            alert('You must have at least one dashboard');
            return;
        }
        if (!confirm('Are you sure you want to delete this dashboard?')) return;

        try {
            await dispatch(deleteDashboard(id)).unwrap();
        } catch (error) {
            console.error('Failed to delete dashboard:', error);
        }
    };

    return (
        <Modal
            isOpen={isDashboardSelectorOpen}
            onClose={handleClose}
            title="Dashboards"
            description="Select or create a dashboard"
            size="md"
        >
            <div className="space-y-4">
                {/* Dashboard list */}
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {dashboards.map((dashboard) => (
                        <div
                            key={dashboard.id}
                            onClick={() => handleSelectDashboard(dashboard)}
                            className="w-full flex items-center justify-between p-3 rounded-lg border transition-all hover:border-accent-blue group cursor-pointer"
                            style={{
                                borderColor: currentDashboard?.id === dashboard.id
                                    ? 'var(--accent-blue)'
                                    : 'var(--border-color)',
                                backgroundColor: currentDashboard?.id === dashboard.id
                                    ? 'rgba(59, 130, 246, 0.1)'
                                    : 'var(--bg-secondary)',
                            }}
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                                    style={{
                                        backgroundColor: currentDashboard?.id === dashboard.id
                                            ? 'rgba(59, 130, 246, 0.2)'
                                            : 'var(--bg-hover)',
                                    }}
                                >
                                    <LayoutDashboard
                                        className="w-5 h-5"
                                        style={{
                                            color: currentDashboard?.id === dashboard.id
                                                ? 'var(--accent-blue)'
                                                : 'var(--text-muted)',
                                        }}
                                    />
                                </div>
                                <div className="text-left">
                                    <p
                                        className="font-medium"
                                        style={{ color: 'var(--text-primary)' }}
                                    >
                                        {dashboard.name}
                                    </p>
                                    <p
                                        className="text-xs"
                                        style={{ color: 'var(--text-muted)' }}
                                    >
                                        {dashboard.widgets?.length || 0} widgets
                                        {dashboard.isDefault && ' • Default'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {currentDashboard?.id === dashboard.id && (
                                    <Check
                                        className="w-5 h-5"
                                        style={{ color: 'var(--accent-blue)' }}
                                    />
                                )}
                                <button
                                    onClick={(e) => handleDeleteDashboard(dashboard.id, e)}
                                    className="p-1.5 rounded opacity-0 group-hover:opacity-100 hover:bg-dark-bg-hover transition-all"
                                    title="Delete dashboard"
                                >
                                    <Trash2
                                        className="w-4 h-4"
                                        style={{ color: 'var(--accent-red)' }}
                                    />
                                </button>
                            </div>
                        </div>
                    ))}

                    {dashboards.length === 0 && !loading && (
                        <div
                            className="text-center py-8"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            No dashboards yet. Create your first one!
                        </div>
                    )}
                </div>

                {/* Create new dashboard */}
                {showCreateForm ? (
                    <div
                        className="p-4 rounded-lg border space-y-3"
                        style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--bg-secondary)'
                        }}
                    >
                        <Input
                            label="Dashboard Name"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="My Dashboard"
                            autoFocus
                        />
                        <Input
                            label="Description (optional)"
                            value={newDescription}
                            onChange={(e) => setNewDescription(e.target.value)}
                            placeholder="Dashboard description..."
                        />
                        <div className="flex gap-2 pt-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowCreateForm(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={handleCreateDashboard}
                                isLoading={isCreating}
                                disabled={!newName.trim()}
                            >
                                Create
                            </Button>
                        </div>
                    </div>
                ) : (
                    <Button
                        variant="secondary"
                        className="w-full"
                        onClick={() => setShowCreateForm(true)}
                        icon={<Plus className="w-4 h-4" />}
                    >
                        Create New Dashboard
                    </Button>
                )}
            </div>
        </Modal>
    );
}
