'use client';

import React, { useState } from 'react';
import { Download, Copy, Check } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { closeExportModal } from '@/store';
import { Modal, Button } from '@/components/ui';
import { RootState } from '@/store/store';

export default function ExportModal() {
    const dispatch = useAppDispatch();
    const { isExportModalOpen } = useAppSelector((state: RootState) => state.ui);
    const { currentDashboard } = useAppSelector((state: RootState) => state.dashboard);

    const [copied, setCopied] = useState(false);
    const [exportData, setExportData] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleClose = () => {
        dispatch(closeExportModal());
        setExportData(null);
        setCopied(false);
    };

    const handleExport = async () => {
        if (!currentDashboard) return;

        setIsLoading(true);
        try {
            const response = await fetch(`/api/export?dashboardId=${currentDashboard.id}`);
            if (!response.ok) throw new Error('Export failed');

            const data = await response.text();
            setExportData(data);
        } catch (error) {
            console.error('Export error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = () => {
        if (!exportData || !currentDashboard) return;

        const blob = new Blob([exportData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentDashboard.name.replace(/\s+/g, '_')}_export.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleCopy = async () => {
        if (!exportData) return;

        try {
            await navigator.clipboard.writeText(exportData);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error('Copy failed:', error);
        }
    };

    return (
        <Modal
            isOpen={isExportModalOpen}
            onClose={handleClose}
            title="Export Dashboard"
            description="Export your dashboard configuration as JSON"
            size="lg"
        >
            <div className="space-y-4">
                {!exportData ? (
                    <div className="text-center py-8">
                        <div
                            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                            style={{ backgroundColor: 'var(--bg-hover)' }}
                        >
                            <Download className="w-8 h-8" style={{ color: 'var(--accent-blue)' }} />
                        </div>
                        <p
                            className="text-lg font-medium mb-2"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            Export "{currentDashboard?.name}"
                        </p>
                        <p
                            className="text-sm mb-6"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            This will export all widgets and their configurations
                        </p>
                        <Button
                            variant="primary"
                            onClick={handleExport}
                            isLoading={isLoading}
                            icon={<Download className="w-4 h-4" />}
                        >
                            Generate Export
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Preview */}
                        <div
                            className="rounded-lg p-4 max-h-[300px] overflow-auto font-mono text-xs"
                            style={{
                                backgroundColor: 'var(--bg-primary)',
                                color: 'var(--text-secondary)'
                            }}
                        >
                            <pre>{exportData}</pre>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                            <Button
                                variant="secondary"
                                className="flex-1"
                                onClick={handleCopy}
                                icon={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            >
                                {copied ? 'Copied!' : 'Copy to Clipboard'}
                            </Button>
                            <Button
                                variant="primary"
                                className="flex-1"
                                onClick={handleDownload}
                                icon={<Download className="w-4 h-4" />}
                            >
                                Download JSON
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}
