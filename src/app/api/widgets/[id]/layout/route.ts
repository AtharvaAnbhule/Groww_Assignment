import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// PUT /api/widgets/[id]/layout - Update widget layout
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: widgetId } = await params;
        const body = await request.json();
        const { x, y, w, h, minW, minH, maxW, maxH, static: isStatic } = body;

        // Check if layout exists
        const existingLayout = await prisma.widgetLayout.findUnique({
            where: { widgetId },
        });

        let layout;
        if (existingLayout) {
            // Update existing layout
            layout = await prisma.widgetLayout.update({
                where: { widgetId },
                data: {
                    ...(x !== undefined && { x }),
                    ...(y !== undefined && { y }),
                    ...(w !== undefined && { w }),
                    ...(h !== undefined && { h }),
                    ...(minW !== undefined && { minW }),
                    ...(minH !== undefined && { minH }),
                    ...(maxW !== undefined && { maxW }),
                    ...(maxH !== undefined && { maxH }),
                    ...(isStatic !== undefined && { static: isStatic }),
                },
            });
        } else {
            // Create new layout
            layout = await prisma.widgetLayout.create({
                data: {
                    widgetId,
                    x: x ?? 0,
                    y: y ?? 0,
                    w: w ?? 4,
                    h: h ?? 3,
                    minW: minW ?? 2,
                    minH: minH ?? 2,
                    maxW,
                    maxH,
                    static: isStatic ?? false,
                },
            });
        }

        return NextResponse.json(layout);
    } catch (error) {
        console.error('Error updating widget layout:', error);
        return NextResponse.json(
            { error: 'Failed to update widget layout' },
            { status: 500 }
        );
    }
}
