import { ReactNode } from 'react';
import Navigation from './Navigation';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <main className="flex-1 pb-20 md:pb-0 md:pl-64">
                {children}
            </main>
            <Navigation />
            <footer className="hidden md:block fixed bottom-0 left-0 w-64 bg-card border-t border-border px-4 py-3 text-center text-xs text-muted-foreground">
                Built with{' '}
                <span className="text-primary">♥</span>{' '}
                using{' '}
                <a
                    href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'family-hub')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline font-semibold"
                >
                    caffeine.ai
                </a>
                {' '}© {new Date().getFullYear()}
            </footer>
            {/* Mobile footer */}
            <div className="md:hidden fixed bottom-16 left-0 right-0 bg-card border-t border-border px-4 py-2 text-center text-xs text-muted-foreground">
                Built with <span className="text-primary">♥</span> using{' '}
                <a
                    href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'family-hub')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline font-semibold"
                >
                    caffeine.ai
                </a>
            </div>
        </div>
    );
}
