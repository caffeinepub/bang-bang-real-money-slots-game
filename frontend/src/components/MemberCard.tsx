import type { FamilyMember } from '../backend';
import { formatRole, getRoleColor } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface MemberCardProps {
    member: FamilyMember;
    compact?: boolean;
}

export default function MemberCard({ member, compact = false }: MemberCardProps) {
    if (compact) {
        return (
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-lg flex-shrink-0">
                    {member.avatar || '👤'}
                </div>
                <span className="text-sm font-semibold text-foreground truncate">{member.name}</span>
            </div>
        );
    }

    return (
        <div className="bg-card rounded-2xl border border-border p-4 flex flex-col items-center gap-2 shadow-card hover:shadow-warm transition-shadow">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-3xl">
                {member.avatar || '👤'}
            </div>
            <div className="text-center">
                <p className="font-poppins font-bold text-foreground">{member.name}</p>
                <Badge className={`mt-1 text-xs ${getRoleColor(member.role)}`} variant="outline">
                    {formatRole(member.role)}
                </Badge>
            </div>
        </div>
    );
}
