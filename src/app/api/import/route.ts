import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { DashboardExport } from '@/types';
import { WidgetType, DataFormat } from '@prisma/client';

const DEMO_USER_ID = 'demo-user-001';

// POST /api/import - Import dashboard from JSON
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { data, userId: providedUserId } = body;

        const userId = providedUserId || DEMO_USER_ID;

        // Validate import data structure
        if (!isValidImportData(data)) {
            return NextResponse.json(
                { error: 'Invalid import data structure' },
                { status: 400 }
            );
        }

        const importData = data as DashboardExport;

        // Ensure user exists
        await ensureUser(userId);

        // Create dashboard with widgets
        const dashboard = await prisma.dashboard.create({
            data: {
                name: `${importData.dashboard.name} (Imported)`,
                description: importData.dashboard.description,
                userId,
                widgets: {
                    create: importData.widgets.map((widget) => ({
                        type: widget.type as WidgetType,
                        title: widget.title,
                        apiConfig: widget.apiConfig || {},
                        displayConfig: widget.displayConfig || {},
                        dataFormat: (widget.dataFormat as DataFormat) || 'RAW',
                        refreshInterval: widget.refreshInterval || 60,
                        layout: {
                            create: {
                                x: widget.layout?.x ?? 0,
                                y: widget.layout?.y ?? 0,
                                w: widget.layout?.w ?? 4,
                                h: widget.layout?.h ?? 3,
                                minW: widget.layout?.minW ?? 2,
                                minH: widget.layout?.minH ?? 2,
                            },
                        },
                    })),
                },
            },
            include: {
                widgets: {
                    include: { layout: true },
                },
            },
        });

        return NextResponse.json(dashboard, { status: 201 });
    } catch (error) {
        console.error('Error importing dashboard:', error);
        return NextResponse.json(
            { error: 'Failed to import dashboard' },
            { status: 500 }
        );
    }
}

// Validate import data structure
function isValidImportData(data: unknown): data is DashboardExport {
    if (!data || typeof data !== 'object') return false;

    const d = data as Record<string, unknown>;

    if (!d.version || typeof d.version !== 'string') return false;
    if (!d.dashboard || typeof d.dashboard !== 'object') return false;
    if (!Array.isArray(d.widgets)) return false;

    return true;
}

// Ensure user exists
async function ensureUser(userId: string) {
    const existingUser = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!existingUser) {
        await prisma.user.create({
            data: {
                id: userId,
                email: `${userId}@demo.finboard.app`,
                name: 'Demo User',
            },
        });
    }
}
