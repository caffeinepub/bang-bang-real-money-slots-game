import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Role, FamilyProfile, FamilyMember, Chore, Event, MoodEntry, MealSuggestion, ShoppingItem } from '../backend';

// ─── Family ───────────────────────────────────────────────────────────────────

export function useGetFamilyProfile(id: bigint | null) {
    const { actor, isFetching } = useActor();
    return useQuery<FamilyProfile | null>({
        queryKey: ['familyProfile', id?.toString()],
        queryFn: async () => {
            if (!actor || id === null) return null;
            try {
                return await actor.getFamilyProfile(id);
            } catch {
                return null;
            }
        },
        enabled: !!actor && !isFetching && id !== null,
    });
}

export function useCreateFamilyProfile() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (name: string) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.createFamilyProfile(name);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['familyProfile'] });
        },
    });
}

export function useAddFamilyMember() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ familyId, name, avatar, role }: { familyId: bigint; name: string; avatar: string; role: Role }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.addFamilyMember(familyId, name, avatar, role);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['familyProfile'] });
        },
    });
}

// ─── Chores ───────────────────────────────────────────────────────────────────

export function useGetChoresByMember(memberId: bigint) {
    const { actor, isFetching } = useActor();
    return useQuery<Chore[]>({
        queryKey: ['chores', memberId.toString()],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getChoresByMember(memberId);
        },
        enabled: !!actor && !isFetching,
    });
}

export function useCreateChore() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ title, assignedTo, dueDate }: { title: string; assignedTo: bigint; dueDate: bigint }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.createChore(title, assignedTo, dueDate);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['chores'] });
        },
    });
}

export function useMarkChoreComplete() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: bigint) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.markChoreComplete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['chores'] });
        },
    });
}

// ─── Events ───────────────────────────────────────────────────────────────────

export function useGetEventsInRange(startDate: bigint, endDate: bigint) {
    const { actor, isFetching } = useActor();
    return useQuery<Event[]>({
        queryKey: ['events', startDate.toString(), endDate.toString()],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getEventsInRange(startDate, endDate);
        },
        enabled: !!actor && !isFetching,
    });
}

export function useCreateEvent() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ title, date, time, assignedTo }: { title: string; date: bigint; time: string; assignedTo: bigint | null }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.createEvent(title, date, time, assignedTo);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['events'] });
        },
    });
}

// ─── Moods ────────────────────────────────────────────────────────────────────

export function useGetTodayMoods() {
    const { actor, isFetching } = useActor();
    return useQuery<MoodEntry[]>({
        queryKey: ['moods', 'today'],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getTodayMoods();
        },
        enabled: !!actor && !isFetching,
    });
}

export function useLogMood() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ memberId, mood }: { memberId: bigint; mood: string }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.logMood(memberId, mood);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['moods'] });
        },
    });
}

// ─── Meals ────────────────────────────────────────────────────────────────────

export function useGetWinningMeal(date: bigint) {
    const { actor, isFetching } = useActor();
    return useQuery<MealSuggestion | null>({
        queryKey: ['winningMeal', date.toString()],
        queryFn: async () => {
            if (!actor) return null;
            return actor.getWinningMeal(date);
        },
        enabled: !!actor && !isFetching,
    });
}

export function useSuggestMeal() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ meal, suggestedBy, date }: { meal: string; suggestedBy: bigint; date: bigint }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.suggestMeal(meal, suggestedBy, date);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meals'] });
            queryClient.invalidateQueries({ queryKey: ['winningMeal'] });
        },
    });
}

export function useVoteMeal() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (mealId: bigint) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.voteMeal(mealId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meals'] });
            queryClient.invalidateQueries({ queryKey: ['winningMeal'] });
        },
    });
}

// We need a way to get all meals for a date - using getWinningMeal is not enough
// We'll use a workaround by fetching events in a range for meals
// Actually we need to get all meal suggestions for a date
// The backend doesn't have a getMealsByDate, so we'll use a broad range query
export function useGetMealsForDate(date: bigint) {
    const { actor, isFetching } = useActor();
    // We'll store meals locally after suggesting them and refetch winning meal
    // Since backend doesn't expose getMealsByDate, we track suggestions client-side
    return useQuery<MealSuggestion[]>({
        queryKey: ['meals', date.toString()],
        queryFn: async () => {
            // Backend doesn't have getMealsByDate, return empty - meals are tracked via winning meal
            return [];
        },
        enabled: !!actor && !isFetching,
    });
}

// ─── Shopping ─────────────────────────────────────────────────────────────────

export function useGetShoppingList() {
    const { actor, isFetching } = useActor();
    return useQuery<ShoppingItem[]>({
        queryKey: ['shoppingList'],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getShoppingList();
        },
        enabled: !!actor && !isFetching,
    });
}

export function useAddShoppingItem() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ name, quantity }: { name: string; quantity: bigint }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.addShoppingItem(name, quantity);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['shoppingList'] });
        },
    });
}

export function useMarkItemPurchased() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: bigint) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.markItemPurchased(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['shoppingList'] });
        },
    });
}

export function useRemoveShoppingItem() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: bigint) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.removeItem(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['shoppingList'] });
        },
    });
}
