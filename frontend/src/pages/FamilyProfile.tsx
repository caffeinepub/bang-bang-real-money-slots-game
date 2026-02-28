import { useState, useEffect } from 'react';
import { Users, Plus, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFamilyContext } from '@/lib/familyContext';
import { useGetFamilyProfile, useCreateFamilyProfile, useAddFamilyMember } from '@/hooks/useQueries';
import MemberCard from '@/components/MemberCard';
import type { Role } from '../backend';
import { Skeleton } from '@/components/ui/skeleton';

const AVATAR_OPTIONS = ['👨', '👩', '👦', '👧', '👴', '👵', '🧑', '👶', '🐶', '🐱', '🦊', '🐻', '🐼', '🦁', '🐯', '🐸'];

export default function FamilyProfile() {
    const { familyId, setFamilyId, familyProfile, setFamilyProfile } = useFamilyContext();
    const [familyName, setFamilyName] = useState('');
    const [memberName, setMemberName] = useState('');
    const [memberAvatar, setMemberAvatar] = useState('👨');
    const [memberRole, setMemberRole] = useState<'parent' | 'child' | 'other'>('parent');
    const [otherRole, setOtherRole] = useState('');
    const [addMemberOpen, setAddMemberOpen] = useState(false);

    const { data: profile, isLoading } = useGetFamilyProfile(familyId);
    const createFamily = useCreateFamilyProfile();
    const addMember = useAddFamilyMember();

    useEffect(() => {
        if (profile) setFamilyProfile(profile);
    }, [profile, setFamilyProfile]);

    const handleCreateFamily = async () => {
        if (!familyName.trim()) return;
        const id = await createFamily.mutateAsync(familyName.trim());
        setFamilyId(id);
        setFamilyName('');
    };

    const handleAddMember = async () => {
        if (!memberName.trim() || familyId === null) return;
        let role: Role;
        if (memberRole === 'parent') role = { __kind__: 'parent', parent: null };
        else if (memberRole === 'child') role = { __kind__: 'child', child: null };
        else role = { __kind__: 'other', other: otherRole || 'Other' };

        await addMember.mutateAsync({ familyId, name: memberName.trim(), avatar: memberAvatar, role });
        setMemberName('');
        setMemberAvatar('👨');
        setMemberRole('parent');
        setOtherRole('');
        setAddMemberOpen(false);
    };

    return (
        <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
                    <Users size={22} className="text-primary" />
                </div>
                <div>
                    <h1 className="font-poppins font-bold text-2xl text-foreground">Family Profile</h1>
                    <p className="text-sm text-muted-foreground">Manage your family group and members</p>
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    <Skeleton className="h-24 w-full rounded-2xl" />
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
                    </div>
                </div>
            ) : !familyId || !profile ? (
                <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
                    <h2 className="font-poppins font-bold text-lg text-foreground mb-1">Create Your Family</h2>
                    <p className="text-sm text-muted-foreground mb-4">Start by giving your family a name.</p>
                    <div className="flex gap-3">
                        <Input
                            placeholder="e.g. The Smiths"
                            value={familyName}
                            onChange={e => setFamilyName(e.target.value)}
                            className="rounded-xl"
                            onKeyDown={e => e.key === 'Enter' && handleCreateFamily()}
                        />
                        <Button
                            onClick={handleCreateFamily}
                            disabled={!familyName.trim() || createFamily.isPending}
                            className="rounded-xl font-bold"
                        >
                            {createFamily.isPending ? 'Creating...' : 'Create'}
                        </Button>
                    </div>
                </div>
            ) : (
                <>
                    {/* Family Header */}
                    <div className="bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/20 rounded-2xl p-5 mb-6 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">Family Name</p>
                            <h2 className="font-poppins font-bold text-2xl text-foreground">{profile.name}</h2>
                            <p className="text-sm text-muted-foreground">{profile.members.length} member{profile.members.length !== 1 ? 's' : ''}</p>
                        </div>
                        <span className="text-5xl">🏠</span>
                    </div>

                    {/* Members Grid */}
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-poppins font-bold text-lg text-foreground">Members</h3>
                        <Dialog open={addMemberOpen} onOpenChange={setAddMemberOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm" className="rounded-xl gap-1 font-bold">
                                    <Plus size={16} /> Add Member
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-2xl max-w-sm">
                                <DialogHeader>
                                    <DialogTitle className="font-poppins">Add Family Member</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 pt-2">
                                    <div>
                                        <Label className="text-sm font-semibold">Name</Label>
                                        <Input
                                            placeholder="Member name"
                                            value={memberName}
                                            onChange={e => setMemberName(e.target.value)}
                                            className="mt-1 rounded-xl"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-semibold">Avatar</Label>
                                        <div className="mt-1 flex flex-wrap gap-2">
                                            {AVATAR_OPTIONS.map(emoji => (
                                                <button
                                                    key={emoji}
                                                    onClick={() => setMemberAvatar(emoji)}
                                                    className={`w-9 h-9 rounded-xl text-xl flex items-center justify-center border-2 transition-all ${memberAvatar === emoji ? 'border-primary bg-primary/10 scale-110' : 'border-border hover:border-primary/50'}`}
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-semibold">Role</Label>
                                        <Select value={memberRole} onValueChange={(v) => setMemberRole(v as 'parent' | 'child' | 'other')}>
                                            <SelectTrigger className="mt-1 rounded-xl">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="parent">Parent</SelectItem>
                                                <SelectItem value="child">Child</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {memberRole === 'other' && (
                                            <Input
                                                placeholder="Specify role"
                                                value={otherRole}
                                                onChange={e => setOtherRole(e.target.value)}
                                                className="mt-2 rounded-xl"
                                            />
                                        )}
                                    </div>
                                    <Button
                                        onClick={handleAddMember}
                                        disabled={!memberName.trim() || addMember.isPending}
                                        className="w-full rounded-xl font-bold"
                                    >
                                        {addMember.isPending ? 'Adding...' : 'Add Member'}
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {profile.members.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">
                            <span className="text-4xl block mb-2">👥</span>
                            <p className="font-semibold">No members yet</p>
                            <p className="text-sm">Add your first family member!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {profile.members.map(member => (
                                <MemberCard key={member.id.toString()} member={member} />
                            ))}
                        </div>
                    )}

                    <div className="mt-6 p-4 bg-muted/50 rounded-2xl border border-border text-center">
                        <p className="text-xs text-muted-foreground">Family ID: <span className="font-mono font-bold">{familyId.toString()}</span></p>
                        <p className="text-xs text-muted-foreground mt-1">This ID is saved in your browser for future visits.</p>
                    </div>
                </>
            )}
        </div>
    );
}
