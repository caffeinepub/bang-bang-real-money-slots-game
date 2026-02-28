import { Link } from '@tanstack/react-router';
import { Users, CheckSquare, Calendar, Smile, UtensilsCrossed, ShoppingCart, ArrowRight } from 'lucide-react';
import { useFamilyContext } from '@/lib/familyContext';
import { useGetFamilyProfile } from '@/hooks/useQueries';
import { useEffect } from 'react';

const sections = [
    { path: '/family', label: 'Family', icon: Users, emoji: '👨‍👩‍👧‍👦', desc: 'Manage family profiles & members', color: 'from-orange-100 to-amber-50 border-orange-200' },
    { path: '/chores', label: 'Chores', icon: CheckSquare, emoji: '✅', desc: 'Track tasks & assignments', color: 'from-green-100 to-emerald-50 border-green-200' },
    { path: '/calendar', label: 'Calendar', icon: Calendar, emoji: '📅', desc: 'Shared family events', color: 'from-blue-100 to-sky-50 border-blue-200' },
    { path: '/moods', label: 'Moods', icon: Smile, emoji: '😊', desc: 'Daily mood check-ins', color: 'from-yellow-100 to-amber-50 border-yellow-200' },
    { path: '/meals', label: 'Meals', icon: UtensilsCrossed, emoji: '🍽️', desc: 'Vote on what to eat', color: 'from-rose-100 to-pink-50 border-rose-200' },
    { path: '/shopping', label: 'Shopping', icon: ShoppingCart, emoji: '🛒', desc: 'Shared shopping list', color: 'from-purple-100 to-violet-50 border-purple-200' },
];

export default function Dashboard() {
    const { familyId, setFamilyProfile } = useFamilyContext();
    const { data: profile } = useGetFamilyProfile(familyId);

    useEffect(() => {
        if (profile) setFamilyProfile(profile);
    }, [profile, setFamilyProfile]);

    return (
        <div className="min-h-screen">
            {/* Hero Banner */}
            <div className="relative w-full overflow-hidden rounded-b-3xl shadow-warm">
                <img
                    src="/assets/generated/family-hub-hero.dim_1200x400.png"
                    alt="FamilyHub Hero"
                    className="w-full object-cover max-h-56 md:max-h-72"
                    onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                <div className="absolute bottom-4 left-6">
                    <h1 className="font-poppins font-bold text-2xl md:text-3xl text-white drop-shadow-lg">
                        Welcome to FamilyHub 🏠
                    </h1>
                    {profile && (
                        <p className="text-white/90 text-sm font-semibold drop-shadow">
                            {profile.name} · {profile.members.length} member{profile.members.length !== 1 ? 's' : ''}
                        </p>
                    )}
                </div>
            </div>

            <div className="px-4 md:px-8 py-6 max-w-4xl mx-auto">
                {!familyId && (
                    <div className="mb-6 bg-primary/10 border border-primary/30 rounded-2xl p-4 flex items-center gap-3">
                        <span className="text-2xl">👋</span>
                        <div className="flex-1">
                            <p className="font-semibold text-foreground">Get started!</p>
                            <p className="text-sm text-muted-foreground">Create your family profile to unlock all features.</p>
                        </div>
                        <Link to="/family" className="flex items-center gap-1 text-primary font-bold text-sm hover:underline">
                            Set up <ArrowRight size={14} />
                        </Link>
                    </div>
                )}

                <h2 className="font-poppins font-bold text-xl text-foreground mb-4">Quick Access</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {sections.map(({ path, label, emoji, desc, color }) => (
                        <Link
                            key={path}
                            to={path}
                            className={`bg-gradient-to-br ${color} border rounded-2xl p-4 flex flex-col gap-2 hover:shadow-warm transition-all duration-200 hover:-translate-y-0.5 group`}
                        >
                            <span className="text-3xl">{emoji}</span>
                            <div>
                                <p className="font-poppins font-bold text-foreground text-sm">{label}</p>
                                <p className="text-xs text-muted-foreground leading-tight">{desc}</p>
                            </div>
                            <ArrowRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors self-end" />
                        </Link>
                    ))}
                </div>

                {profile && profile.members.length > 0 && (
                    <div className="mt-6">
                        <h2 className="font-poppins font-bold text-xl text-foreground mb-3">Family Members</h2>
                        <div className="flex flex-wrap gap-3">
                            {profile.members.map(member => (
                                <div key={member.id.toString()} className="flex items-center gap-2 bg-card border border-border rounded-full px-3 py-2 shadow-xs">
                                    <span className="text-xl">{member.avatar || '👤'}</span>
                                    <span className="text-sm font-semibold text-foreground">{member.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
