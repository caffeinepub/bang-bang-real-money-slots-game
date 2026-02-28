import { useState } from 'react';
import { Calendar as CalIcon, Plus, ChevronLeft, ChevronRight, Trash2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useFamilyContext } from '@/lib/familyContext';
import { useGetEventsInRange, useCreateEvent } from '@/hooks/useQueries';
import { dateToNanoseconds, nanosecondsToDate, formatTime, getMonthRange } from '@/lib/utils';
import type { Event } from '../backend';
import { cn } from '@/lib/utils';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function CalendarPage() {
    const { familyId, members } = useFamilyContext();
    const today = new Date();
    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth());
    const [selectedDate, setSelectedDate] = useState<Date | null>(today);
    const [addOpen, setAddOpen] = useState(false);
    const [eventTitle, setEventTitle] = useState('');
    const [eventDate, setEventDate] = useState(today.toISOString().split('T')[0]);
    const [eventTime, setEventTime] = useState('09:00');
    const [eventAssignee, setEventAssignee] = useState<string>('none');

    const { start, end } = getMonthRange(viewYear, viewMonth);
    const { data: events = [], isLoading } = useGetEventsInRange(start, end);
    const createEvent = useCreateEvent();

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const getEventsForDay = (day: number) => {
        const d = new Date(viewYear, viewMonth, day);
        return events.filter(e => {
            const ed = nanosecondsToDate(e.date);
            return ed.getFullYear() === d.getFullYear() && ed.getMonth() === d.getMonth() && ed.getDate() === d.getDate();
        });
    };

    const selectedDayEvents = selectedDate ? getEventsForDay(selectedDate.getDate()) : [];

    const prevMonth = () => {
        if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
        else setViewMonth(m => m - 1);
    };
    const nextMonth = () => {
        if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
        else setViewMonth(m => m + 1);
    };

    const handleCreate = async () => {
        if (!eventTitle.trim() || !eventDate) return;
        const date = dateToNanoseconds(new Date(eventDate));
        const assignedTo = eventAssignee !== 'none' ? BigInt(eventAssignee) : null;
        await createEvent.mutateAsync({ title: eventTitle.trim(), date, time: eventTime, assignedTo });
        setEventTitle('');
        setEventDate(today.toISOString().split('T')[0]);
        setEventTime('09:00');
        setEventAssignee('none');
        setAddOpen(false);
    };

    return (
        <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                        <CalIcon size={22} className="text-blue-600" />
                    </div>
                    <div>
                        <h1 className="font-poppins font-bold text-2xl text-foreground">Calendar</h1>
                        <p className="text-sm text-muted-foreground">Family events & schedule</p>
                    </div>
                </div>
                <Dialog open={addOpen} onOpenChange={setAddOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" className="rounded-xl gap-1 font-bold">
                            <Plus size={16} /> Add Event
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-2xl max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="font-poppins">Add Event</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-2">
                            <div>
                                <Label className="text-sm font-semibold">Title</Label>
                                <Input placeholder="Event title" value={eventTitle} onChange={e => setEventTitle(e.target.value)} className="mt-1 rounded-xl" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <Label className="text-sm font-semibold">Date</Label>
                                    <Input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} className="mt-1 rounded-xl" />
                                </div>
                                <div>
                                    <Label className="text-sm font-semibold">Time</Label>
                                    <Input type="time" value={eventTime} onChange={e => setEventTime(e.target.value)} className="mt-1 rounded-xl" />
                                </div>
                            </div>
                            {members.length > 0 && (
                                <div>
                                    <Label className="text-sm font-semibold">Assign To (optional)</Label>
                                    <Select value={eventAssignee} onValueChange={setEventAssignee}>
                                        <SelectTrigger className="mt-1 rounded-xl">
                                            <SelectValue placeholder="No assignment" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">No assignment</SelectItem>
                                            {members.map(m => (
                                                <SelectItem key={m.id.toString()} value={m.id.toString()}>
                                                    {m.avatar} {m.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            <Button onClick={handleCreate} disabled={!eventTitle.trim() || !eventDate || createEvent.isPending} className="w-full rounded-xl font-bold">
                                {createEvent.isPending ? 'Adding...' : 'Add Event'}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Calendar Grid */}
            <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden mb-4">
                {/* Month Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                    <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-xl">
                        <ChevronLeft size={18} />
                    </Button>
                    <h2 className="font-poppins font-bold text-lg text-foreground">
                        {MONTHS[viewMonth]} {viewYear}
                    </h2>
                    <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-xl">
                        <ChevronRight size={18} />
                    </Button>
                </div>

                {/* Day Headers */}
                <div className="grid grid-cols-7 border-b border-border">
                    {DAYS.map(d => (
                        <div key={d} className="text-center text-xs font-bold text-muted-foreground py-2">{d}</div>
                    ))}
                </div>

                {/* Day Cells */}
                {isLoading ? (
                    <div className="p-4"><Skeleton className="h-40 w-full rounded-xl" /></div>
                ) : (
                    <div className="grid grid-cols-7">
                        {Array.from({ length: firstDay }).map((_, i) => (
                            <div key={`empty-${i}`} className="h-12 md:h-16 border-b border-r border-border/50" />
                        ))}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            const dayEvents = getEventsForDay(day);
                            const isToday = today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === day;
                            const isSelected = selectedDate?.getFullYear() === viewYear && selectedDate?.getMonth() === viewMonth && selectedDate?.getDate() === day;
                            return (
                                <button
                                    key={day}
                                    onClick={() => setSelectedDate(new Date(viewYear, viewMonth, day))}
                                    className={cn(
                                        'h-12 md:h-16 border-b border-r border-border/50 flex flex-col items-center pt-1.5 gap-0.5 transition-all hover:bg-accent/50',
                                        isSelected && 'bg-primary/10',
                                        isToday && 'font-bold'
                                    )}
                                >
                                    <span className={cn(
                                        'text-sm w-7 h-7 flex items-center justify-center rounded-full',
                                        isToday && 'bg-primary text-primary-foreground',
                                        isSelected && !isToday && 'bg-primary/20 text-primary'
                                    )}>
                                        {day}
                                    </span>
                                    {dayEvents.length > 0 && (
                                        <div className="flex gap-0.5">
                                            {dayEvents.slice(0, 3).map((_, ei) => (
                                                <div key={ei} className="w-1.5 h-1.5 rounded-full bg-primary" />
                                            ))}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Selected Day Events */}
            {selectedDate && (
                <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
                    <h3 className="font-poppins font-bold text-foreground mb-3">
                        {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </h3>
                    {selectedDayEvents.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">No events this day</p>
                    ) : (
                        <div className="space-y-2">
                            {selectedDayEvents.map(event => {
                                const assignee = event.assignedTo !== undefined ? members.find(m => m.id === event.assignedTo) : null;
                                return (
                                    <div key={event.id.toString()} className="flex items-center gap-3 p-3 bg-primary/5 border border-primary/20 rounded-xl">
                                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-foreground truncate">{event.title}</p>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Clock size={10} /> {formatTime(event.time)}
                                                {assignee && <span>· {assignee.avatar} {assignee.name}</span>}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
