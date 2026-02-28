import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Role = {
    __kind__: "other";
    other: string;
} | {
    __kind__: "child";
    child: null;
} | {
    __kind__: "parent";
    parent: null;
};
export interface Chore {
    id: bigint;
    title: string;
    assignedTo: bigint;
    completed: boolean;
    dueDate: Time;
}
export interface ShoppingItem {
    id: bigint;
    name: string;
    purchased: boolean;
    quantity: bigint;
}
export type Time = bigint;
export interface MealSuggestion {
    id: bigint;
    suggestedBy: bigint;
    votes: bigint;
    date: Time;
    meal: string;
}
export interface FamilyProfile {
    id: bigint;
    members: Array<FamilyMember>;
    name: string;
}
export interface Event {
    id: bigint;
    title: string;
    assignedTo?: bigint;
    date: Time;
    time: string;
}
export interface FamilyMember {
    id: bigint;
    name: string;
    role: Role;
    avatar: string;
}
export interface MoodEntry {
    memberId: bigint;
    date: Time;
    mood: string;
}
export interface backendInterface {
    addFamilyMember(familyId: bigint, name: string, avatar: string, role: Role): Promise<bigint>;
    addShoppingItem(name: string, quantity: bigint): Promise<bigint>;
    createChore(title: string, assignedTo: bigint, dueDate: Time): Promise<bigint>;
    createEvent(title: string, date: Time, time: string, assignedTo: bigint | null): Promise<bigint>;
    createFamilyProfile(name: string): Promise<bigint>;
    getChoresByMember(memberId: bigint): Promise<Array<Chore>>;
    getEventsInRange(startDate: Time, endDate: Time): Promise<Array<Event>>;
    getFamilyProfile(id: bigint): Promise<FamilyProfile>;
    getShoppingList(): Promise<Array<ShoppingItem>>;
    getTodayMoods(): Promise<Array<MoodEntry>>;
    getWinningMeal(date: Time): Promise<MealSuggestion | null>;
    logMood(memberId: bigint, mood: string): Promise<void>;
    markChoreComplete(id: bigint): Promise<void>;
    markItemPurchased(id: bigint): Promise<void>;
    removeItem(id: bigint): Promise<void>;
    suggestMeal(meal: string, suggestedBy: bigint, date: Time): Promise<bigint>;
    voteMeal(mealId: bigint): Promise<void>;
}
