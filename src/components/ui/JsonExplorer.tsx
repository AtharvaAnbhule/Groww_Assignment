'use client';

import React, { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface JsonExplorerProps {
    data: unknown;
    onSelectPath?: (path: string, value: unknown) => void;
    selectedPaths?: string[];
    maxDepth?: number;
}

export default function JsonExplorer({
    data,
    onSelectPath,
    selectedPaths = [],
    maxDepth = 10,
}: JsonExplorerProps) {
    if (!data) {
        return (
            <div
                className="p-4 text-center text-sm"
                style={{ color: 'var(--text-muted)' }}
            >
                No data to display
            </div>
        );
    }

    return (
        <div
            className="font-mono text-sm p-2 rounded-lg overflow-auto"
            style={{ backgroundColor: 'var(--bg-primary)' }}
        >
            <JsonNode
                keyName="root"
                value={data}
                path=""
                depth={0}
                maxDepth={maxDepth}
                onSelectPath={onSelectPath}
                selectedPaths={selectedPaths}
                isRoot
            />
        </div>
    );
}

interface JsonNodeProps {
    keyName: string;
    value: unknown;
    path: string;
    depth: number;
    maxDepth: number;
    onSelectPath?: (path: string, value: unknown) => void;
    selectedPaths: string[];
    isRoot?: boolean;
}

function JsonNode({
    keyName,
    value,
    path,
    depth,
    maxDepth,
    onSelectPath,
    selectedPaths,
    isRoot = false,
}: JsonNodeProps) {
    const [isExpanded, setIsExpanded] = useState(depth < 2);
    const [copied, setCopied] = useState(false);

    const currentPath = isRoot ? '' : path ? `${path}.${keyName}` : keyName;
    const isSelected = selectedPaths.includes(currentPath);
    const isExpandable = (typeof value === 'object' && value !== null) || Array.isArray(value);
    const isArray = Array.isArray(value);

    const valueType = useMemo(() => {
        if (value === null) return 'null';
        if (Array.isArray(value)) return 'array';
        return typeof value;
    }, [value]);

    const displayValue = useMemo(() => {
        if (value === null) return 'null';
        if (value === undefined) return 'undefined';
        if (typeof value === 'string') return `"${value}"`;
        if (typeof value === 'boolean') return value ? 'true' : 'false';
        if (typeof value === 'number') return String(value);
        if (Array.isArray(value)) return `Array(${value.length})`;
        if (typeof value === 'object') return `Object(${Object.keys(value).length})`;
        return String(value);
    }, [value]);

    const handleSelect = () => {
        if (onSelectPath && !isExpandable) {
            onSelectPath(currentPath, value);
        }
    };

    const handleCopy = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await navigator.clipboard.writeText(currentPath);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch (error) {
            console.error('Copy failed:', error);
        }
    };

    if (depth > maxDepth) {
        return (
            <span style={{ color: 'var(--text-muted)' }}>...</span>
        );
    }

    const valueColorMap: Record<string, string> = {
        string: 'var(--accent-green)',
        number: 'var(--accent-orange)',
        boolean: 'var(--accent-purple)',
        null: 'var(--accent-red)',
        undefined: 'var(--accent-red)',
        array: 'var(--text-secondary)',
        object: 'var(--text-secondary)',
        bigint: 'var(--accent-orange)',
        function: 'var(--accent-blue)',
        symbol: 'var(--accent-cyan)',
    };
    const valueColor = valueColorMap[valueType] || 'var(--text-primary)';

    return (
        <div className="select-none">
            <div
                className={cn(
                    'flex items-center gap-1 py-0.5 px-1 rounded group',
                    'hover:bg-dark-bg-hover cursor-pointer',
                    isSelected && 'bg-accent-blue/20 hover:bg-accent-blue/30'
                )}
                onClick={isExpandable ? () => setIsExpanded(!isExpanded) : handleSelect}
                style={{ marginLeft: isRoot ? 0 : depth * 16 }}
            >
                {/* Expand/collapse toggle */}
                {isExpandable ? (
                    <button
                        className="p-0.5"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsExpanded(!isExpanded);
                        }}
                    >
                        {isExpanded ? (
                            <ChevronDown className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
                        ) : (
                            <ChevronRight className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
                        )}
                    </button>
                ) : (
                    <span className="w-4" />
                )}

                {/* Key */}
                {!isRoot && (
                    <>
                        <span style={{ color: 'var(--accent-cyan)' }}>{keyName}</span>
                        <span style={{ color: 'var(--text-muted)' }}>:</span>
                    </>
                )}

                {/* Value preview */}
                <span style={{ color: valueColor }} className="ml-1">
                    {isExpandable ? (
                        isArray ? '[' : '{'
                    ) : (
                        displayValue
                    )}
                </span>

                {isExpandable && !isExpanded && (
                    <>
                        <span style={{ color: 'var(--text-muted)' }}>...</span>
                        <span style={{ color: valueColor }}>{isArray ? ']' : '}'}</span>
                    </>
                )}

                {/* Copy path button */}
                {!isRoot && (
                    <button
                        className="ml-auto opacity-0 group-hover:opacity-100 p-0.5 transition-opacity"
                        onClick={handleCopy}
                        title={`Copy path: ${currentPath}`}
                    >
                        {copied ? (
                            <Check className="w-3 h-3" style={{ color: 'var(--accent-green)' }} />
                        ) : (
                            <Copy className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
                        )}
                    </button>
                )}
            </div>

            {/* Children */}
            {isExpandable && isExpanded && (
                <div>
                    {isArray
                        ? (value as unknown[]).map((item, index) => (
                            <JsonNode
                                key={index}
                                keyName={String(index)}
                                value={item}
                                path={currentPath}
                                depth={depth + 1}
                                maxDepth={maxDepth}
                                onSelectPath={onSelectPath}
                                selectedPaths={selectedPaths}
                            />
                        ))
                        : Object.entries(value as Record<string, unknown>).map(([key, val]) => (
                            <JsonNode
                                key={key}
                                keyName={key}
                                value={val}
                                path={currentPath}
                                depth={depth + 1}
                                maxDepth={maxDepth}
                                onSelectPath={onSelectPath}
                                selectedPaths={selectedPaths}
                            />
                        ))}

                    {/* Closing bracket */}
                    <span
                        style={{
                            color: valueColor,
                            marginLeft: (depth + 1) * 16
                        }}
                    >
                        {isArray ? ']' : '}'}
                    </span>
                </div>
            )}
        </div>
    );
}

// Example usage section
export function JsonExplorerDemo() {
    const [selectedPaths, setSelectedPaths] = useState<string[]>([]);

    const sampleData = {
        symbol: 'AAPL',
        price: 178.50,
        change: 2.35,
        changePercent: 1.33,
        high: 180.00,
        low: 176.25,
        volume: 45000000,
        marketCap: 2800000000000,
        fundamentals: {
            pe: 28.5,
            eps: 6.26,
            dividend: 0.96,
        },
        history: [
            { date: '2024-01-01', close: 175.00 },
            { date: '2024-01-02', close: 177.25 },
        ],
    };

    const handleSelectPath = (path: string, value: unknown) => {
        setSelectedPaths((prev) =>
            prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]
        );
        console.log('Selected:', path, value);
    };

    return (
        <div className="space-y-4">
            <JsonExplorer
                data={sampleData}
                onSelectPath={handleSelectPath}
                selectedPaths={selectedPaths}
            />
            <div
                className="text-xs p-2 rounded"
                style={{ backgroundColor: 'var(--bg-card)' }}
            >
                <strong>Selected paths:</strong> {selectedPaths.join(', ') || 'None'}
            </div>
        </div>
    );
}
