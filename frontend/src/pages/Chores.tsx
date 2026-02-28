import { useState } from 'react';
import { CheckSquare, Plus, Calendar as CalIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useFamilyContext } from '@/lib/familyContext';
import { useGetChoresByMember, useCreateChore, useMarkChoreComplete } from '@/hooks/useQueries';
import { dateToNanoseconds, nanosecondsToDate, formatDate } from '@/lib/utils';
import type { Chore } from '../backend';

function MemberChores({ memberId, memberName, memberAvatar }: { memberId: bigint; memberName: string; memberAvatar: string }) {
    const { data: chores = [], isLoading } = useGetChoresByMember(memberId);
    const markComplete = useMarkChoreComplete();

    if (isLoading) return <Skeleton className="h-20 rounded-2xl" />;
    if (chores.length === 0) return null;

    return (
        <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
            <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{memberAvatar}</span>
                <h3 className="font-poppins font-bold text-foreground">{memberName}</h3>
                <Badge variant="secondary" className="ml-auto text-xs">
                    {chores.filter(c => !c.completed).length} pending
                </Badge>
            </div>
            <div className="space-y-2">
                {chores.map(chore => (
                    <ChoreItem key={chore.id.toString()} chore={chore} onComplete={() => markComplete.mutate(chore.id)} />
                ))}
            </div>
        </div>
    );
}

function ChoreItem({ chore, onComplete }: { chore: Chore; onComplete: () => void }) {
    const dueDate = nanosecondsToDate(chore.dueDate);
    const isOverdue = !chore.completed && dueDate < new Date();

    return (
        <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${chore.completed ? 'bg-muted/40 border-border opacity-60' : 'bg-background border-border hover:border-primary/30'}`}>
            <Checkbox
                checked={chore.completed}
                onCheckedChange={() => !chore.completed && onComplete()}
                disabled={chore.completed}
                className="rounded-md"
            />
            <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${chore.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {chore.title}
                </p>
                <p className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                    <CalIcon size={10} />
                    {formatDate(dueDate)}
                    {isOverdue && ' · Overdue'}
                </p>
            </div>
            {chore.completed && <Badge variant="secondary" className="text-xs shrink-0">Done ✓</Badge>}
        </div>
    );
}

export default function Chores() {
    const { familyId, members } = useFamilyContext();
    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [assignedTo, setAssignedTo] = useState('');
    const [dueDate, setDueDate] = useState('');
    const createChore = useCreateChore();

    const handleCreate = async () => {
        if (!title.trim() || !assignedTo || !dueDate) return;
        const date = dateToNanoseconds(new Date(dueDate));
        await createChore.mutateAsync({ title: title.trim(), assignedTo: BigInt(assignedTo), dueDate: date });
        setTitle('');
        setAssignedTo('');
        setDueDate('');
        setOpen(false);
    };

    return (
        <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                        <CheckSquare size={22} className="text-green-600" />
                    </div>
                    <div>
                        <h1 className="font-poppins font-bold text-2xl text-foreground">Chores</h1>
                        <p className="text-sm text-muted-foreground">Track family tasks</p>
                    </div>
                </div>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" className="rounded-xl gap-1 font-bold" disabled={!familyId || members.length === 0}>
                            <Plus size={16} /> Add Chore
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-2xl max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="font-poppins">Add New Chore</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-2">
                            <div>
                                <Label className="text-sm font-semibold">Title</Label>
                                <Input placeholder="e.g. Wash dishes" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-sm font-semibold">Assign To</Label>
                                <Select value={assignedTo} onValueChange={setAssignedTo}>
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
                            <div>
                                <Label className="text-sm font-semibold">Due Date</Label>
                                <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="mt-1 rounded-xl" />
                            </div>
                            <Button onClick={handleCreate} disabled={!title.trim() || !assignedTo || !dueDate || createChore.isPending} className="w-full rounded-xl font-bold">
                                {createChore.isPending ? 'Adding...' : 'Add Chore'}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {!familyId ? (
                <div className="text-center py-16 text-muted-foreground">
                    <span className="text-5xl block mb-3">🏠</span>
                    <p className="font-semibold text-lg">No family profile yet</p>
                    <p className="text-sm">Create your family profile first to manage chores.</p>
                </div>
            ) : members.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                    <span className="text-5xl block mb-3">👥</span>
                    <p className="font-semibold text-lg">No family members yet</p>
                    <p className="text-sm">Add members in the Family section to assign chores.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {members.map(member => (
                        <MemberChores
                            key={member.id.toString()}
                            memberId={member.id}
                            memberName={member.name}
                            memberAvatar={member.avatar}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
