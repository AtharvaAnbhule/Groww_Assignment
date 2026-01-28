import type { Metadata } from 'next';
import { ReduxProvider } from '@/store/provider';
import './globals.css';

export const metadata: Metadata = {
    title: 'FinBoard - Real-Time Finance Dashboard',
    description: 'A customizable real-time finance dashboard for tracking stocks, crypto, and market data.',
    keywords: ['finance', 'dashboard', 'stocks', 'crypto', 'trading', 'real-time'],
    authors: [{ name: 'FinBoard' }],
    openGraph: {
        title: 'FinBoard - Real-Time Finance Dashboard',
        description: 'Build your personalized finance dashboard with real-time data.',
        type: 'website',
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="icon" href="/favicon.ico" />
            </head>
            <body className="antialiased">
                <ReduxProvider>
                    {children}
                </ReduxProvider>
            </body>
        </html>
    );
}
