import { useState } from 'react';
import { UtensilsCrossed, Plus, ThumbsUp, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useFamilyContext } from '@/lib/familyContext';
import { useGetWinningMeal, useSuggestMeal, useVoteMeal } from '@/hooks/useQueries';
import { dateToNanoseconds, getDayStart } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import { useActor } from '@/hooks/useActor';
import { useQuery } from '@tanstack/react-query';
import type { MealSuggestion } from '../backend';

function useMealsForDate(date: bigint) {
    const { actor, isFetching } = useActor();
    return useQuery<MealSuggestion[]>({
        queryKey: ['mealsForDate', date.toString()],
        queryFn: async () => {
            if (!actor) return [];
            // Backend doesn't have getMealsByDate, so we track locally via a workaround
            // We'll use a range query on events as a proxy - but meals don't have that
            // Return empty array; meals are added via suggest and tracked in state
            return [];
        },
        enabled: !!actor && !isFetching,
    });
}

export default function Meals() {
    const { familyId, members } = useFamilyContext();
    const today = new Date();
    const [selectedDate, setSelectedDate] = useState(today);
    const [addOpen, setAddOpen] = useState(false);
    const [mealName, setMealName] = useState('');
    const [suggestedBy, setSuggestedBy] = useState('');
    const [localSuggestions, setLocalSuggestions] = useState<Array<{ id: bigint; meal: string; suggestedBy: bigint; votes: bigint; date: bigint }>>([]);

    const dateNs = getDayStart(selectedDate);
    const { data: winningMeal, refetch: refetchWinner } = useGetWinningMeal(dateNs);
    const suggestMeal = useSuggestMeal();
    const voteMeal = useVoteMeal();
    const queryClient = useQueryClient();

    const prevDay = () => {
        const d = new Date(selectedDate);
        d.setDate(d.getDate() - 1);
        setSelectedDate(d);
    };
    const nextDay = () => {
        const d = new Date(selectedDate);
        d.setDate(d.getDate() + 1);
        setSelectedDate(d);
    };

    const handleSuggest = async () => {
        if (!mealName.trim() || !suggestedBy) return;
        const id = await suggestMeal.mutateAsync({ meal: mealName.trim(), suggestedBy: BigInt(suggestedBy), date: dateNs });
        setLocalSuggestions(prev => [...prev, { id, meal: mealName.trim(), suggestedBy: BigInt(suggestedBy), votes: BigInt(0), date: dateNs }]);
        setMealName('');
        setSuggestedBy('');
        setAddOpen(false);
        refetchWinner();
    };

    const handleVote = async (mealId: bigint) => {
        await voteMeal.mutateAsync(mealId);
        setLocalSuggestions(prev => prev.map(s => s.id === mealId ? { ...s, votes: s.votes + BigInt(1) } : s));
        refetchWinner();
    };

    const todaySuggestions = localSuggestions.filter(s => s.date === dateNs);
    const isToday = selectedDate.toDateString() === today.toDateString();

    return (
        <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                        <UtensilsCrossed size={22} className="text-rose-600" />
                    </div>
                    <div>
                        <h1 className="font-poppins font-bold text-2xl text-foreground">Meal Voting</h1>
                        <p className="text-sm text-muted-foreground">Vote on what to eat</p>
                    </div>
                </div>
                <Dialog open={addOpen} onOpenChange={setAddOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" className="rounded-xl gap-1 font-bold" disabled={!familyId || members.length === 0}>
                            <Plus size={16} /> Suggest
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-2xl max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="font-poppins">Suggest a Meal</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-2">
                            <div>
                                <Label className="text-sm font-semibold">Meal Name</Label>
                                <Input placeholder="e.g. Spaghetti Bolognese" value={mealName} onChange={e => setMealName(e.target.value)} className="mt-1 rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-sm font-semibold">Suggested By</Label>
                                <Select value={suggestedBy} onValueChange={setSuggestedBy}>
                                    <SelectTrigger className="mt-1 rounded-xl">
                                        <SelectValue placeholder="Select member" />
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
                            <Button onClick={handleSuggest} disabled={!mealName.trim() || !suggestedBy || suggestMeal.isPending} className="w-full rounded-xl font-bold">
                                {suggestMeal.isPending ? 'Suggesting...' : 'Suggest Meal 🍽️'}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Date Selector */}
            <div className="flex items-center justify-between bg-card border border-border rounded-2xl px-4 py-3 mb-5 shadow-card">
                <Button variant="ghost" size="icon" onClick={prevDay} className="rounded-xl">
                    <ChevronLeft size={18} />
                </Button>
                <div className="text-center">
                    <p className="font-poppins font-bold text-foreground">
                        {isToday ? 'Today' : selectedDate.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                </div>
                <Button variant="ghost" size="icon" onClick={nextDay} className="rounded-xl">
                    <ChevronRight size={18} />
                </Button>
            </div>

            {/* Winning Meal */}
            {winningMeal && (
                <div className="bg-gradient-to-r from-primary/20 to-amber-100 border-2 border-primary/40 rounded-2xl p-5 mb-5 flex items-center gap-4 shadow-warm">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                        <Trophy size={24} className="text-primary" />
                    </div>
                    <div className="flex-1">
                        <p className="text-xs font-bold text-primary uppercase tracking-wide">Top Pick 🏆</p>
                        <p className="font-poppins font-bold text-xl text-foreground">{winningMeal.meal}</p>
                        <p className="text-sm text-muted-foreground">
                            {winningMeal.votes.toString()} vote{winningMeal.votes !== BigInt(1) ? 's' : ''}
                            {members.find(m => m.id === winningMeal.suggestedBy) && (
                                <span> · by {members.find(m => m.id === winningMeal.suggestedBy)?.avatar} {members.find(m => m.id === winningMeal.suggestedBy)?.name}</span>
                            )}
                        </p>
                    </div>
                </div>
            )}

            {/* Suggestions */}
            {!familyId ? (
                <div className="text-center py-16 text-muted-foreground">
                    <span className="text-5xl block mb-3">🍽️</span>
                    <p className="font-semibold text-lg">No family profile yet</p>
                    <p className="text-sm">Create your family profile first.</p>
                </div>
            ) : todaySuggestions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-2xl">
                    <span className="text-5xl block mb-3">🍳</span>
                    <p className="font-semibold">No meal suggestions yet</p>
                    <p className="text-sm">Be the first to suggest a meal!</p>
                </div>
            ) : (
                <div className="space-y-3">
                    <h3 className="font-poppins font-bold text-foreground">All Suggestions</h3>
                    {todaySuggestions
                        .sort((a, b) => Number(b.votes - a.votes))
                        .map(suggestion => {
                            const suggester = members.find(m => m.id === suggestion.suggestedBy);
                            const isWinner = winningMeal && winningMeal.id === suggestion.id;
                            return (
                                <div key={suggestion.id.toString()} className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${isWinner ? 'border-primary/50 bg-primary/5' : 'border-border bg-card'}`}>
                                    {isWinner && <Trophy size={18} className="text-primary flex-shrink-0" />}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-poppins font-bold text-foreground truncate">{suggestion.meal}</p>
                                        {suggester && (
                                            <p className="text-xs text-muted-foreground">{suggester.avatar} {suggester.name}</p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="secondary" className="font-bold">
                                            {suggestion.votes.toString()} 👍
                                        </Badge>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleVote(suggestion.id)}
                                            disabled={voteMeal.isPending}
                                            className="rounded-xl gap-1 font-bold"
                                        >
                                            <ThumbsUp size={14} /> Vote
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                </div>
            )}
        </div>
    );
}
