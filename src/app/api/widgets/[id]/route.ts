import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { DataFormat } from '@prisma/client';

// GET /api/widgets/[id] - Get a specific widget
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const widget = await prisma.widget.findUnique({
            where: { id },
            include: { layout: true },
        });

        if (!widget) {
            return NextResponse.json(
                { error: 'Widget not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(widget);
    } catch (error) {
        console.error('Error fetching widget:', error);
        return NextResponse.json(
            { error: 'Failed to fetch widget' },
            { status: 500 }
        );
    }
}

// PUT /api/widgets/[id] - Update a widget
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const {
            title,
            apiConfig,
            displayConfig,
            dataFormat,
            refreshInterval,
            isAutoRefresh,
            isVisible,
        } = body;

        const updateData: Record<string, unknown> = {};

        if (title !== undefined) updateData.title = title;
        if (apiConfig !== undefined) {
            // Merge with existing config
            const existing = await prisma.widget.findUnique({ where: { id } });
            updateData.apiConfig = { ...(existing?.apiConfig as object || {}), ...apiConfig };
        }
        if (displayConfig !== undefined) {
            const existing = await prisma.widget.findUnique({ where: { id } });
            updateData.displayConfig = { ...(existing?.displayConfig as object || {}), ...displayConfig };
        }
        if (dataFormat !== undefined) updateData.dataFormat = dataFormat as DataFormat;
        if (refreshInterval !== undefined) updateData.refreshInterval = refreshInterval;
        if (isAutoRefresh !== undefined) updateData.isAutoRefresh = isAutoRefresh;
        if (isVisible !== undefined) updateData.isVisible = isVisible;

        const widget = await prisma.widget.update({
            where: { id },
            data: updateData,
            include: { layout: true },
        });

        return NextResponse.json(widget);
    } catch (error) {
        console.error('Error updating widget:', error);
        return NextResponse.json(
            { error: 'Failed to update widget' },
            { status: 500 }
        );
    }
}

// DELETE /api/widgets/[id] - Delete a widget
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        await prisma.widget.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting widget:', error);
        return NextResponse.json(
            { error: 'Failed to delete widget' },
            { status: 500 }
        );
    }
}
