import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { WidgetType, DataFormat } from '@prisma/client';

// Default layout positions for new widgets
function getDefaultLayout(widgetCount: number) {
    const row = Math.floor(widgetCount / 3);
    const col = widgetCount % 3;
    return {
        x: col * 4,
        y: row * 4,
        w: 4,
        h: 3,
        minW: 2,
        minH: 2,
    };
}

// GET /api/widgets - Get widgets for a dashboard
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const dashboardId = searchParams.get('dashboardId');

        if (!dashboardId) {
            return NextResponse.json(
                { error: 'dashboardId is required' },
                { status: 400 }
            );
        }

        const widgets = await prisma.widget.findMany({
            where: { dashboardId },
            include: { layout: true },
            orderBy: { createdAt: 'asc' },
        });

        return NextResponse.json(widgets);
    } catch (error) {
        console.error('Error fetching widgets:', error);
        return NextResponse.json(
            { error: 'Failed to fetch widgets' },
            { status: 500 }
        );
    }
}

// POST /api/widgets - Create a new widget
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            type,
            title,
            dashboardId,
            apiConfig,
            displayConfig,
            dataFormat,
            refreshInterval,
            layout: layoutConfig,
        } = body;

        if (!dashboardId || !type) {
            return NextResponse.json(
                { error: 'dashboardId and type are required' },
                { status: 400 }
            );
        }

        // Validate widget type
        if (!Object.values(WidgetType).includes(type)) {
            return NextResponse.json(
                { error: 'Invalid widget type' },
                { status: 400 }
            );
        }

        // Get existing widget count for layout positioning
        const existingCount = await prisma.widget.count({
            where: { dashboardId },
        });

        const defaultLayout = getDefaultLayout(existingCount);

        // Create widget with layout
        const widget = await prisma.widget.create({
            data: {
                type: type as WidgetType,
                title: title || `New ${type.replace('_', ' ')} Widget`,
                dashboardId,
                apiConfig: apiConfig || {},
                displayConfig: displayConfig || {},
                dataFormat: (dataFormat as DataFormat) || 'RAW',
                refreshInterval: refreshInterval || 60,
                layout: {
                    create: {
                        x: layoutConfig?.x ?? defaultLayout.x,
                        y: layoutConfig?.y ?? defaultLayout.y,
                        w: layoutConfig?.w ?? defaultLayout.w,
                        h: layoutConfig?.h ?? defaultLayout.h,
                        minW: layoutConfig?.minW ?? defaultLayout.minW,
                        minH: layoutConfig?.minH ?? defaultLayout.minH,
                    },
                },
            },
            include: { layout: true },
        });

        return NextResponse.json(widget, { status: 201 });
    } catch (error) {
        console.error('Error creating widget:', error);
        return NextResponse.json(
            { error: 'Failed to create widget' },
            { status: 500 }
        );
    }
}
