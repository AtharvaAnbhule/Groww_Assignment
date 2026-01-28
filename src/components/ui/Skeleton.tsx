'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
    animation?: boolean;
}

export function Skeleton({
    className,
    variant = 'rectangular',
    width,
    height,
    animation = true,
}: SkeletonProps) {
    const variantClasses = {
        text: 'rounded',
        circular: 'rounded-full',
        rectangular: 'rounded-lg',
    };

    return (
        <div
            className={cn(
                'bg-dark-bg-hover',
                animation && 'skeleton',
                variantClasses[variant],
                className
            )}
            style={{
                width: typeof width === 'number' ? `${width}px` : width,
                height: typeof height === 'number' ? `${height}px` : height,
            }}
        />
    );
}

// Pre-built skeleton components for common use cases

export function SkeletonCard() {
    return (
        <div className="card p-4 space-y-3">
            <div className="flex items-center justify-between">
                <Skeleton width={120} height={20} variant="text" />
                <Skeleton width={40} height={20} variant="text" />
            </div>
            <Skeleton height={60} className="w-full" />
            <div className="flex gap-2">
                <Skeleton width={80} height={16} variant="text" />
                <Skeleton width={60} height={16} variant="text" />
            </div>
        </div>
    );
}

export function SkeletonChart() {
    return (
        <div className="card p-4 space-y-4">
            <div className="flex items-center justify-between">
                <Skeleton width={150} height={24} variant="text" />
                <div className="flex gap-2">
                    <Skeleton width={60} height={28} />
                    <Skeleton width={60} height={28} />
                </div>
            </div>
            <Skeleton height={200} className="w-full" />
            <div className="flex justify-between">
                {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} width={40} height={12} variant="text" />
                ))}
            </div>
        </div>
    );
}

export function SkeletonTable() {
    return (
        <div className="card p-4 space-y-3">
            <div className="flex items-center justify-between mb-4">
                <Skeleton width={180} height={24} variant="text" />
                <Skeleton width={200} height={36} />
            </div>
            {/* Header */}
            <div className="flex gap-4 pb-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} width={100} height={16} variant="text" className="flex-1" />
                ))}
            </div>
            {/* Rows */}
            {[1, 2, 3, 4, 5].map((row) => (
                <div key={row} className="flex gap-4 py-2">
                    {[1, 2, 3, 4].map((col) => (
                        <Skeleton key={col} height={20} variant="text" className="flex-1" />
                    ))}
                </div>
            ))}
        </div>
    );
}

export function SkeletonFinanceCard() {
    return (
        <div className="card p-4 space-y-3">
            <div className="flex items-center gap-3">
                <Skeleton width={40} height={40} variant="circular" />
                <div className="space-y-1">
                    <Skeleton width={80} height={18} variant="text" />
                    <Skeleton width={60} height={14} variant="text" />
                </div>
            </div>
            <div className="flex items-baseline gap-2">
                <Skeleton width={100} height={32} variant="text" />
                <Skeleton width={60} height={20} variant="text" />
            </div>
            <Skeleton height={40} className="w-full" />
        </div>
    );
}
