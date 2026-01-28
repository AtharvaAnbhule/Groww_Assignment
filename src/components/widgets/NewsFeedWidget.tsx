'use client';

import React from 'react';
import { ExternalLink, Calendar, MessageSquare } from 'lucide-react';
import { Widget, NewsItem } from '@/types';
import WidgetWrapper, { WidgetEmptyState } from './WidgetWrapper';
import { Skeleton } from '@/components/ui';
import { timeAgo, cn } from '@/lib/utils';

interface NewsFeedWidgetProps {
    widget: Widget;
    data?: NewsItem[] | null;
    isLoading?: boolean;
    error?: string | null;
    onRefresh?: () => void;
}

export default function NewsFeedWidget({
    widget,
    data,
    isLoading = false,
    error = null,
    onRefresh,
}: NewsFeedWidgetProps) {
    if (isLoading) {
        return (
            <WidgetWrapper widget={widget} isLoading={isLoading}>
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex gap-3">
                            <Skeleton className="w-16 h-16 rounded-lg flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                                <Skeleton height={14} className="w-3/4" />
                                <Skeleton height={10} className="w-full" />
                                <Skeleton height={10} className="w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            </WidgetWrapper>
        );
    }

    if (!data || data.length === 0) {
        return (
            <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
                <WidgetEmptyState title="No news found" description="Configure a valid symbol or check your API key" />
            </WidgetWrapper>
        );
    }

    return (
        <WidgetWrapper widget={widget} error={error} onRefresh={onRefresh}>
            <div className="h-full overflow-y-auto space-y-4 pr-1">
                {data.map((item, i) => (
                    <a
                        key={item.id || i}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex gap-3 p-2 rounded-xl transition-all hover:bg-dark-bg-hover border border-transparent hover:border-border-color"
                    >
                        {item.imageUrl && (
                            <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border" style={{ borderColor: 'var(--border-color)' }}>
                                <img
                                    src={item.imageUrl}
                                    alt=""
                                    className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-300"
                                    onError={(e) => (e.currentTarget.style.display = 'none')}
                                />
                            </div>
                        )}
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                            <div>
                                <h5 className="text-xs font-bold line-clamp-2 leading-tight mb-1 group-hover:text-accent-blue transition-colors" style={{ color: 'var(--text-primary)' }}>
                                    {item.title}
                                </h5>
                                <p className="text-[10px] line-clamp-1 opacity-70 mb-2" style={{ color: 'var(--text-secondary)' }}>
                                    {item.summary}
                                </p>
                            </div>
                            <div className="flex items-center justify-between text-[9px] font-medium" style={{ color: 'var(--text-muted)' }}>
                                <div className="flex items-center gap-2">
                                    <span className="text-accent-blue/80 opacity-100 uppercase font-black">{item.source}</span>
                                    <span>•</span>
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-2.5 h-2.5" />
                                        {timeAgo(item.publishedAt)}
                                    </div>
                                </div>
                                <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        </div>
                    </a>
                ))}
            </div>
        </WidgetWrapper>
    );
}
