'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TrendingUp, BarChart3, Wallet, Zap } from 'lucide-react';

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        // Auto-redirect to dashboard after a brief moment
        const timer = setTimeout(() => {
            router.push('/dashboard');
        }, 100);

        return () => clearTimeout(timer);
    }, [router]);

    return (
        <main className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
            <div className="text-center space-y-8 animate-in">
                {/* Logo */}
                <div className="flex items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-green to-accent-blue flex items-center justify-center">
                        <TrendingUp className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-green to-accent-blue bg-clip-text text-transparent">
                        FinBoard
                    </h1>
                </div>

                {/* Tagline */}
                <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
                    Your Real-Time Finance Dashboard
                </p>

                {/* Features */}
                <div className="flex items-center justify-center gap-8 mt-8">
                    <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                        <BarChart3 className="w-5 h-5" />
                        <span className="text-sm">Live Charts</span>
                    </div>
                    <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                        <Wallet className="w-5 h-5" />
                        <span className="text-sm">Watchlists</span>
                    </div>
                    <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                        <Zap className="w-5 h-5" />
                        <span className="text-sm">Real-time</span>
                    </div>
                </div>

                {/* Loading indicator */}
                <div className="flex items-center justify-center gap-2 mt-8">
                    <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
                    <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        Loading dashboard...
                    </span>
                </div>
            </div>
        </main>
    );
}
