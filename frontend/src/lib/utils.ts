import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Role } from '../backend';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatRole(role: Role): string {
    if (role.__kind__ === 'parent') return 'Parent';
    if (role.__kind__ === 'child') return 'Child';
    if (role.__kind__ === 'other') return role.other || 'Other';
    return 'Other';
}

export function getRoleColor(role: Role): string {
    if (role.__kind__ === 'parent') return 'bg-primary/20 text-primary';
    if (role.__kind__ === 'child') return 'bg-secondary/40 text-secondary-foreground';
    return 'bg-muted text-muted-foreground';
}

export function dateToNanoseconds(date: Date): bigint {
    return BigInt(date.getTime()) * BigInt(1_000_000);
}

export function nanosecondsToDate(ns: bigint): Date {
    return new Date(Number(ns / BigInt(1_000_000)));
}

export function formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(time: string): string {
    if (!time) return '';
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${ampm}`;
}

export function getDayStart(date: Date): bigint {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return dateToNanoseconds(d);
}

export function getDayEnd(date: Date): bigint {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return dateToNanoseconds(d);
}

export function getMonthRange(year: number, month: number): { start: bigint; end: bigint } {
    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end = new Date(year, month + 1, 0, 23, 59, 59, 999);
    return { start: dateToNanoseconds(start), end: dateToNanoseconds(end) };
}

export const MOOD_OPTIONS = [
    { label: 'Happy', emoji: '😄', color: 'bg-yellow-100 border-yellow-300 text-yellow-700' },
    { label: 'Excited', emoji: '🤩', color: 'bg-orange-100 border-orange-300 text-orange-700' },
    { label: 'Calm', emoji: '😌', color: 'bg-blue-100 border-blue-300 text-blue-700' },
    { label: 'Tired', emoji: '😴', color: 'bg-purple-100 border-purple-300 text-purple-700' },
    { label: 'Sad', emoji: '😢', color: 'bg-indigo-100 border-indigo-300 text-indigo-700' },
    { label: 'Angry', emoji: '😠', color: 'bg-red-100 border-red-300 text-red-700' },
];

export function getMoodEmoji(mood: string): string {
    const found = MOOD_OPTIONS.find(m => m.label.toLowerCase() === mood.toLowerCase());
    return found ? found.emoji : '😐';
}

export function getMoodColor(mood: string): string {
    const found = MOOD_OPTIONS.find(m => m.label.toLowerCase() === mood.toLowerCase());
    return found ? found.color : 'bg-gray-100 border-gray-300 text-gray-700';
}
