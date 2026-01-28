'use client';

import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Search, ChevronLeft, ChevronRight, Filter, X as CloseIcon } from 'lucide-react';
import { Widget, TableColumn, StockQuote } from '@/types';
import WidgetWrapper, { WidgetEmptyState } from './WidgetWrapper';
import { SkeletonTable, Input } from '@/components/ui';
import { formatValue, cn } from '@/lib/utils';

interface TableWidgetProps {
    widget: Widget;
    data?: StockQuote[] | Record<string, unknown>[] | null;
    isLoading?: boolean;
    error?: string | null;
    onRefresh?: () => void;
}

type SortDirection = 'asc' | 'desc' | null;

export default function TableWidget({
    widget,
    data,
    isLoading = false,
    error = null,
    onRefresh,
}: TableWidgetProps) {
    const { displayConfig } = widget;
    const columns = displayConfig?.columns || getDefaultColumns(data);
    const pageSize = displayConfig?.pageSize || 10;
    const showSearch = displayConfig?.showSearch ?? true;
    const sortable = displayConfig?.sortable ?? true;

    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [sortColumn, setSortColumn] = useState<string | null>(null);
    const [sortDirection, setSortDirection] = useState<SortDirection>(null);
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [activeFilterColumn, setActiveFilterColumn] = useState<string | null>(null);

    // Process and filter data
    const processedData = useMemo(() => {
        if (!data || !Array.isArray(data)) return [];

        let result = [...data];

        // Apply search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter((row) =>
                Object.values(row).some((value) =>
                    String(value).toLowerCase().includes(query)
                )
            );
        }

        // Apply column filters
        Object.entries(filters).forEach(([key, value]) => {
            if (!value) return;
            const filterVal = value.toLowerCase();
            result = result.filter((row) => {
                const rowVal = String((row as any)[key] ?? '').toLowerCase();
                return rowVal.includes(filterVal);
            });
        });

        // Apply sorting
        if (sortColumn && sortDirection) {
            result.sort((a, b) => {
                const aVal = (a as Record<string, unknown>)[sortColumn];
                const bVal = (b as Record<string, unknown>)[sortColumn];

                if (typeof aVal === 'number' && typeof bVal === 'number') {
                    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
                }

                const aStr = String(aVal);
                const bStr = String(bVal);
                return sortDirection === 'asc'
                    ? aStr.localeCompare(bStr)
                    : bStr.localeCompare(aStr);
            });
        }

        return result;
    }, [data, searchQuery, sortColumn, sortDirection]);

    // Pagination
    const totalPages = Math.ceil(processedData.length / pageSize);
    const paginatedData = processedData.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const handleSort = (columnKey: string) => {
        if (!sortable) return;

        if (sortColumn === columnKey) {
            if (sortDirection === 'asc') {
                setSortDirection('desc');
            } else if (sortDirection === 'desc') {
                setSortColumn(null);
                setSortDirection(null);
            }
        } else {
            setSortColumn(columnKey);
            setSortDirection('asc');
        }
    };

    if (isLoading) {
        return (
            <WidgetWrapper widget={widget} isLoading={isLoading}>
                <SkeletonTable />
            </WidgetWrapper>
        );
    }

    if (!data || data.length === 0) {
        return (
            <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
                <WidgetEmptyState
                    title="No data"
                    description="Configure API to load table data"
                />
            </WidgetWrapper>
        );
    }

    return (
        <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
            <div className="h-full flex flex-col gap-3">
                {/* Search */}
                {showSearch && (
                    <Input
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                        icon={<Search className="w-4 h-4" />}
                        className="text-sm"
                    />
                )}

                {/* Table */}
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr
                                className="border-b"
                                style={{ borderColor: 'var(--border-color)' }}
                            >
                                {columns.map((column: TableColumn) => (
                                    <th
                                        key={column.key}
                                        className={cn(
                                            'px-3 py-2 text-left font-medium relative',
                                            sortable && column.sortable && 'cursor-pointer hover:bg-dark-bg-hover'
                                        )}
                                        style={{
                                            color: 'var(--text-secondary)',
                                            width: column.width
                                        }}
                                    >
                                        <div className="flex items-center justify-between group">
                                            <div
                                                className="flex items-center gap-1 flex-1"
                                                onClick={() => column.sortable && handleSort(column.key)}
                                            >
                                                {column.label}
                                                {sortable && column.sortable && (
                                                    <span className="opacity-50">
                                                        {sortColumn === column.key ? (
                                                            sortDirection === 'asc' ? (
                                                                <ChevronUp className="w-3 h-3" />
                                                            ) : (
                                                                <ChevronDown className="w-3 h-3" />
                                                            )
                                                        ) : (
                                                            <ChevronUp className="w-3 h-3 opacity-0 group-hover:opacity-50" />
                                                        )}
                                                    </span>
                                                )}
                                            </div>

                                            <button
                                                className={cn(
                                                    "p-1 rounded hover:bg-dark-bg-active transition-colors",
                                                    filters[column.key] ? "text-accent-blue opacity-100" : "opacity-0 group-hover:opacity-50"
                                                )}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveFilterColumn(activeFilterColumn === column.key ? null : column.key);
                                                }}
                                            >
                                                <Filter className="w-3 h-3" />
                                            </button>

                                            {activeFilterColumn === column.key && (
                                                <div
                                                    className="absolute top-full left-0 mt-1 p-2 rounded-lg border shadow-xl z-50 min-w-[150px]"
                                                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
                                                    onClick={e => e.stopPropagation()}
                                                >
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="text-[10px] font-bold uppercase text-text-muted flex-1">Filter {column.label}</span>
                                                        <button onClick={() => setActiveFilterColumn(null)}>
                                                            <CloseIcon className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                    <input
                                                        type="text"
                                                        placeholder="Value..."
                                                        className="w-full bg-dark-bg-hover border border-border-color rounded px-2 py-1 text-xs focus:ring-1 focus:ring-accent-blue outline-none"
                                                        value={filters[column.key] || ''}
                                                        onChange={(e) => {
                                                            setFilters(prev => ({ ...prev, [column.key]: e.target.value }));
                                                            setCurrentPage(1);
                                                        }}
                                                        autoFocus
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedData.map((row, rowIndex) => (
                                <tr
                                    key={rowIndex}
                                    className="border-b hover:bg-dark-bg-hover transition-colors"
                                    style={{ borderColor: 'var(--border-color)' }}
                                >
                                    {columns.map((column: TableColumn) => {
                                        const value = (row as Record<string, unknown>)[column.key];
                                        const formattedValue = column.format
                                            ? formatValue(value as number | string, column.format)
                                            : String(value ?? '-');

                                        // Color for percentage/change values
                                        const isChangeColumn = column.key.toLowerCase().includes('change');
                                        const numValue = typeof value === 'number' ? value : parseFloat(String(value));
                                        const isPositive = !isNaN(numValue) && numValue > 0;
                                        const isNegative = !isNaN(numValue) && numValue < 0;

                                        return (
                                            <td
                                                key={column.key}
                                                className="px-3 py-2"
                                                style={{
                                                    color: isChangeColumn
                                                        ? isPositive
                                                            ? 'var(--accent-green)'
                                                            : isNegative
                                                                ? 'var(--accent-red)'
                                                                : 'var(--text-primary)'
                                                        : 'var(--text-primary)',
                                                }}
                                            >
                                                {formattedValue}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div
                        className="flex items-center justify-between pt-2 border-t"
                        style={{ borderColor: 'var(--border-color)' }}
                    >
                        <span
                            className="text-xs"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            Page {currentPage} of {totalPages}
                        </span>
                        <div className="flex gap-1">
                            <button
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-1 rounded hover:bg-dark-bg-hover disabled:opacity-30"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-1 rounded hover:bg-dark-bg-hover disabled:opacity-30"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </WidgetWrapper>
    );
}

// Generate default columns from data
function getDefaultColumns(data?: unknown[] | null): TableColumn[] {
    if (!data || !Array.isArray(data) || data.length === 0) {
        return [];
    }

    const firstRow = data[0] as Record<string, unknown>;
    return Object.keys(firstRow).slice(0, 5).map((key) => ({
        key,
        label: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
        sortable: true,
    }));
}
