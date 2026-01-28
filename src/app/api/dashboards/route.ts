import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Demo user ID for development
const DEMO_USER_ID = 'demo-user-001';

// GET /api/dashboards - Get all dashboards for a user
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId') || DEMO_USER_ID;

        // Ensure demo user exists
        await ensureDemoUser(userId);

        const dashboards = await prisma.dashboard.findMany({
            where: { userId },
            include: {
                widgets: {
                    include: { layout: true },
                    orderBy: { createdAt: 'asc' },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        console.log(`[API] Fetched ${dashboards.length} dashboards for user ${userId}`);
        return NextResponse.json(dashboards);
    } catch (error) {
        console.error('[API Error] Fetching dashboards:', error);
        return NextResponse.json(
            {
                error: 'Failed to fetch dashboards',
                details: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            },
            { status: 500 }
        );
    }
}

// POST /api/dashboards - Create a new dashboard
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, description, isDefault, userId: providedUserId } = body;

        const userId = providedUserId || DEMO_USER_ID;
        console.log(`[API] Creating dashboard for user: ${userId}, name: ${name}`);

        // Ensure demo user exists
        await ensureDemoUser(userId);

        // If this is set as default, unset other defaults
        if (isDefault) {
            console.log(`[API] Unsetting other default dashboards for user: ${userId}`);
            await prisma.dashboard.updateMany({
                where: { userId, isDefault: true },
                data: { isDefault: false },
            });
        }

        const dashboard = await prisma.dashboard.create({
            data: {
                name: name || 'New Dashboard',
                description,
                isDefault: isDefault || false,
                userId,
            },
            include: {
                widgets: {
                    include: { layout: true },
                },
            },
        });

        console.log(`[API] Dashboard created successfully: ${dashboard.id}`);
        return NextResponse.json(dashboard, { status: 201 });
    } catch (error) {
        console.error('[API Error] Creating dashboard:', error);
        return NextResponse.json(
            {
                error: 'Failed to create dashboard',
                details: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            },
            { status: 500 }
        );
    }
}

// Helper to ensure demo user exists
async function ensureDemoUser(userId: string) {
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
