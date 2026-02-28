import { useState } from 'react';
import { Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useFamilyContext } from '@/lib/familyContext';
import { useGetTodayMoods, useLogMood } from '@/hooks/useQueries';
import { MOOD_OPTIONS, getMoodEmoji, getMoodColor } from '@/lib/utils';
import type { FamilyMember } from '../backend';

export default function Moods() {
    const { familyId, members } = useFamilyContext();
    const { data: todayMoods = [], isLoading } = useGetTodayMoods();
    const logMood = useLogMood();
    const [selectedMember, setSelectedMember] = useState('');
    const [selectedMood, setSelectedMood] = useState('');

    const handleLogMood = async () => {
        if (!selectedMember || !selectedMood) return;
        await logMood.mutateAsync({ memberId: BigInt(selectedMember), mood: selectedMood });
        setSelectedMood('');
    };

    const getMemberMood = (member: FamilyMember) => {
        const entry = todayMoods.find(m => m.memberId === member.id);
        return entry?.mood ?? null;
    };

    return (
        <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
                    <Smile size={22} className="text-yellow-600" />
                </div>
                <div>
                    <h1 className="font-poppins font-bold text-2xl text-foreground">Mood Tracker</h1>
                    <p className="text-sm text-muted-foreground">How is everyone feeling today?</p>
                </div>
            </div>

            {!familyId ? (
                <div className="text-center py-16 text-muted-foreground">
                    <span className="text-5xl block mb-3">😊</span>
                    <p className="font-semibold text-lg">No family profile yet</p>
                    <p className="text-sm">Create your family profile first.</p>
                </div>
            ) : (
                <>
                    {/* Log Mood Section */}
                    <div className="bg-card border border-border rounded-2xl p-5 shadow-card mb-6">
                        <h2 className="font-poppins font-bold text-lg text-foreground mb-4">Log a Mood</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-foreground block mb-1">Who?</label>
                                <Select value={selectedMember} onValueChange={setSelectedMember}>
                                    <SelectTrigger className="rounded-xl">
                                        <SelectValue placeholder="Select family member" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {members.map(m => (
                                            <SelectItem key={m.id.toString()} value={m.id.toString()}>
                                                {m.avatar} {m.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-foreground block mb-2">How are you feeling?</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {MOOD_OPTIONS.map(mood => (
                                        <button
                                            key={mood.label}
                                            onClick={() => setSelectedMood(mood.label)}
                                            className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${selectedMood === mood.label ? 'border-primary bg-primary/10 scale-105 shadow-warm' : 'border-border hover:border-primary/40 bg-background'}`}
                                        >
                                            <span className="text-2xl">{mood.emoji}</span>
                                            <span className="text-xs font-semibold text-foreground">{mood.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <Button
                                onClick={handleLogMood}
                                disabled={!selectedMember || !selectedMood || logMood.isPending}
                                className="w-full rounded-xl font-bold"
                            >
                                {logMood.isPending ? 'Saving...' : 'Log Mood 😊'}
                            </Button>
                        </div>
                    </div>

                    {/* Today's Moods Summary */}
                    <div>
                        <h2 className="font-poppins font-bold text-lg text-foreground mb-3">Today's Moods</h2>
                        {isLoading ? (
                            <div className="grid grid-cols-2 gap-3">
                                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}
                            </div>
                        ) : members.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-6">Add family members to track moods.</p>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {members.map(member => {
                                    const mood = getMemberMood(member);
                                    return (
                                        <div key={member.id.toString()} className={`rounded-2xl border-2 p-4 flex flex-col items-center gap-2 transition-all ${mood ? getMoodColor(mood) : 'bg-muted/40 border-border'}`}>
                                            <span className="text-3xl">{member.avatar}</span>
                                            <p className="font-poppins font-bold text-sm text-center">{member.name}</p>
                                            {mood ? (
                                                <div className="flex items-center gap-1">
                                                    <span className="text-xl">{getMoodEmoji(mood)}</span>
                                                    <span className="text-xs font-semibold">{mood}</span>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-muted-foreground italic">Not logged yet</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
