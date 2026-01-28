'use client';

import React, { useState, useRef } from 'react';
import { Upload, FileJson, AlertCircle, Check } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { closeImportModal, fetchDashboards, setCurrentDashboard } from '@/store';
import { Modal, Button } from '@/components/ui';
import { RootState } from '@/store/store';

const DEMO_USER_ID = 'demo-user-001';

export default function ImportModal() {
    const dispatch = useAppDispatch();
    const { isImportModalOpen } = useAppSelector((state: RootState) => state.ui);

    const [file, setFile] = useState<File | null>(null);
    const [jsonContent, setJsonContent] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [success, setSuccess] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleClose = () => {
        dispatch(closeImportModal());
        setFile(null);
        setJsonContent(null);
        setError(null);
        setSuccess(false);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        if (!selectedFile.name.endsWith('.json')) {
            setError('Please select a JSON file');
            return;
        }

        setFile(selectedFile);
        setError(null);

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target?.result as string;
                JSON.parse(content); // Validate JSON
                setJsonContent(content);
            } catch {
                setError('Invalid JSON file');
                setFile(null);
            }
        };
        reader.readAsText(selectedFile);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            const fakeEvent = {
                target: { files: [droppedFile] },
            } as unknown as React.ChangeEvent<HTMLInputElement>;
            handleFileSelect(fakeEvent);
        }
    };

    const handleImport = async () => {
        if (!jsonContent) return;

        setIsImporting(true);
        setError(null);

        try {
            const data = JSON.parse(jsonContent);

            const response = await fetch('/api/import', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ data, userId: DEMO_USER_ID }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Import failed');
            }

            const importedDashboard = await response.json();

            // Refresh dashboards and select the imported one
            await dispatch(fetchDashboards(DEMO_USER_ID));
            dispatch(setCurrentDashboard(importedDashboard));

            setSuccess(true);
            setTimeout(() => {
                handleClose();
            }, 1500);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Import failed');
        } finally {
            setIsImporting(false);
        }
    };

    return (
        <Modal
            isOpen={isImportModalOpen}
            onClose={handleClose}
            title="Import Dashboard"
            description="Import a dashboard configuration from JSON"
            size="md"
        >
            <div className="space-y-4">
                {success ? (
                    <div className="text-center py-8">
                        <div
                            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                            style={{ backgroundColor: 'rgba(0, 255, 136, 0.1)' }}
                        >
                            <Check className="w-8 h-8" style={{ color: 'var(--accent-green)' }} />
                        </div>
                        <p
                            className="text-lg font-medium"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            Dashboard imported successfully!
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Drop zone */}
                        <div
                            className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors hover:border-accent-blue"
                            style={{
                                borderColor: error ? 'var(--accent-red)' : 'var(--border-color)',
                                backgroundColor: 'var(--bg-secondary)'
                            }}
                            onClick={() => fileInputRef.current?.click()}
                            onDrop={handleDrop}
                            onDragOver={(e) => e.preventDefault()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json"
                                onChange={handleFileSelect}
                                className="hidden"
                            />

                            <div
                                className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
                                style={{ backgroundColor: 'var(--bg-hover)' }}
                            >
                                {file ? (
                                    <FileJson className="w-6 h-6" style={{ color: 'var(--accent-green)' }} />
                                ) : (
                                    <Upload className="w-6 h-6" style={{ color: 'var(--text-muted)' }} />
                                )}
                            </div>

                            {file ? (
                                <p style={{ color: 'var(--text-primary)' }}>{file.name}</p>
                            ) : (
                                <>
                                    <p
                                        className="font-medium mb-1"
                                        style={{ color: 'var(--text-primary)' }}
                                    >
                                        Drop JSON file here or click to browse
                                    </p>
                                    <p
                                        className="text-sm"
                                        style={{ color: 'var(--text-muted)' }}
                                    >
                                        Supports FinBoard export format
                                    </p>
                                </>
                            )}
                        </div>

                        {/* Error message */}
                        {error && (
                            <div
                                className="flex items-center gap-2 p-3 rounded-lg text-sm"
                                style={{
                                    backgroundColor: 'rgba(255, 71, 87, 0.1)',
                                    color: 'var(--accent-red)'
                                }}
                            >
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Preview */}
                        {jsonContent && !error && (
                            <div
                                className="rounded-lg p-4 max-h-[200px] overflow-auto font-mono text-xs"
                                style={{
                                    backgroundColor: 'var(--bg-primary)',
                                    color: 'var(--text-secondary)'
                                }}
                            >
                                <pre>{jsonContent.slice(0, 500)}...</pre>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex justify-end gap-2 pt-4">
                            <Button variant="ghost" onClick={handleClose}>
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                onClick={handleImport}
                                isLoading={isImporting}
                                disabled={!jsonContent || !!error}
                                icon={<Upload className="w-4 h-4" />}
                            >
                                Import Dashboard
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}
