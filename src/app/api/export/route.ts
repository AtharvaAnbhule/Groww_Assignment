import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { DashboardExport } from '@/types';

// GET /api/export?dashboardId=xxx - Export dashboard as JSON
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

        const dashboard = await prisma.dashboard.findUnique({
            where: { id: dashboardId },
            include: {
                widgets: {
                    include: { layout: true },
                },
            },
        });

        if (!dashboard) {
            return NextResponse.json(
                { error: 'Dashboard not found' },
                { status: 404 }
            );
        }

        const exportData: DashboardExport = {
            version: '1.0.0',
            exportedAt: new Date().toISOString(),
            dashboard: {
                name: dashboard.name,
                description: dashboard.description || undefined,
            },
            widgets: dashboard.widgets.map((widget: any) => ({
                type: widget.type,
                title: widget.title,
                apiConfig: widget.apiConfig as DashboardExport['widgets'][0]['apiConfig'],
                displayConfig: widget.displayConfig as DashboardExport['widgets'][0]['displayConfig'],
                dataFormat: widget.dataFormat,
                refreshInterval: widget.refreshInterval,
                layout: widget.layout
                    ? {
                        id: widget.layout.id,
                        x: widget.layout.x,
                        y: widget.layout.y,
                        w: widget.layout.w,
                        h: widget.layout.h,
                        minW: widget.layout.minW,
                        minH: widget.layout.minH,
                        maxW: widget.layout.maxW || undefined,
                        maxH: widget.layout.maxH || undefined,
                    }
                    : {
                        id: '',
                        x: 0,
                        y: 0,
                        w: 4,
                        h: 3,
                    },
            })),
        };

        // Return as downloadable JSON file
        return new NextResponse(JSON.stringify(exportData, null, 2), {
            headers: {
                'Content-Type': 'application/json',
                'Content-Disposition': `attachment; filename="${dashboard.name.replace(/\s+/g, '_')}_export.json"`,
            },
        });
    } catch (error) {
        console.error('Error exporting dashboard:', error);
        return NextResponse.json(
            { error: 'Failed to export dashboard' },
            { status: 500 }
        );
    }
}
