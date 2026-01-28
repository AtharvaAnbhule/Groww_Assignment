import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// PUT /api/widgets/layouts - Batch update widget layouts
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { layouts } = body;

        if (!Array.isArray(layouts)) {
            return NextResponse.json(
                { error: 'layouts must be an array' },
                { status: 400 }
            );
        }

        // Update all layouts in a transaction
        const results = await prisma.$transaction(
            layouts.map(({ widgetId, layout }) =>
                prisma.widgetLayout.upsert({
                    where: { widgetId },
                    update: {
                        x: layout.x,
                        y: layout.y,
                        w: layout.w,
                        h: layout.h,
                    },
                    create: {
                        widgetId,
                        x: layout.x ?? 0,
                        y: layout.y ?? 0,
                        w: layout.w ?? 4,
                        h: layout.h ?? 3,
                        minW: 2,
                        minH: 2,
                    },
                })
            )
        );

        return NextResponse.json(results);
    } catch (error) {
        console.error('Error batch updating layouts:', error);
        return NextResponse.json(
            { error: 'Failed to update layouts' },
            { status: 500 }
        );
    }
}
