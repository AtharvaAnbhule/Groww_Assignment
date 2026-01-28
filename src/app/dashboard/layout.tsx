import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Dashboard | FinBoard',
    description: 'Your personalized real-time finance dashboard',
};

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
