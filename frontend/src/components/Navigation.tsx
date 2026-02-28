import { Link, useRouterState } from '@tanstack/react-router';
import { Home, Users, CheckSquare, Calendar, Smile, UtensilsCrossed, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/family', label: 'Family', icon: Users },
    { path: '/chores', label: 'Chores', icon: CheckSquare },
    { path: '/calendar', label: 'Calendar', icon: Calendar },
    { path: '/moods', label: 'Moods', icon: Smile },
    { path: '/meals', label: 'Meals', icon: UtensilsCrossed },
    { path: '/shopping', label: 'Shopping', icon: ShoppingCart },
];

export default function Navigation() {
    const routerState = useRouterState();
    const currentPath = routerState.location.pathname;

    return (
        <>
            {/* Desktop sidebar */}
            <nav className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-card border-r border-border flex-col shadow-card z-40">
                <div className="px-6 py-6 border-b border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-xl font-bold shadow-warm">
                            🏠
                        </div>
                        <div>
                            <h1 className="font-poppins font-bold text-lg text-foreground leading-tight">FamilyHub</h1>
                            <p className="text-xs text-muted-foreground">Your family, organized</p>
                        </div>
                    </div>
                </div>
                <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {navItems.map(({ path, label, icon: Icon }) => {
                        const isActive = currentPath === path;
                        return (
                            <Link
                                key={path}
                                to={path}
                                className={cn(
                                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150',
                                    isActive
                                        ? 'bg-primary text-primary-foreground shadow-warm'
                                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                                )}
                            >
                                <Icon size={20} />
                                <span>{label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Mobile bottom nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40 shadow-[0_-2px_16px_rgba(0,0,0,0.08)]">
                <div className="flex items-center justify-around px-1 py-2">
                    {navItems.map(({ path, label, icon: Icon }) => {
                        const isActive = currentPath === path;
                        return (
                            <Link
                                key={path}
                                to={path}
                                className={cn(
                                    'flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all duration-150 min-w-0',
                                    isActive
                                        ? 'text-primary'
                                        : 'text-muted-foreground'
                                )}
                            >
                                <div className={cn(
                                    'p-1.5 rounded-lg transition-all',
                                    isActive ? 'bg-primary/15' : ''
                                )}>
                                    <Icon size={18} />
                                </div>
                                <span className="text-[10px] font-semibold truncate">{label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </>
    );
}
