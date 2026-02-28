import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { FamilyProfile, FamilyMember } from '../backend';

interface FamilyContextType {
    familyId: bigint | null;
    setFamilyId: (id: bigint | null) => void;
    familyProfile: FamilyProfile | null;
    setFamilyProfile: (profile: FamilyProfile | null) => void;
    members: FamilyMember[];
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export function FamilyProvider({ children }: { children: ReactNode }) {
    const [familyId, setFamilyIdState] = useState<bigint | null>(() => {
        const stored = localStorage.getItem('familyId');
        return stored ? BigInt(stored) : null;
    });
    const [familyProfile, setFamilyProfile] = useState<FamilyProfile | null>(null);

    const setFamilyId = (id: bigint | null) => {
        setFamilyIdState(id);
        if (id !== null) {
            localStorage.setItem('familyId', id.toString());
        } else {
            localStorage.removeItem('familyId');
        }
    };

    const members = familyProfile?.members ?? [];

    return (
        <FamilyContext.Provider value={{ familyId, setFamilyId, familyProfile, setFamilyProfile, members }}>
            {children}
        </FamilyContext.Provider>
    );
}

export function useFamilyContext() {
    const ctx = useContext(FamilyContext);
    if (!ctx) throw new Error('useFamilyContext must be used within FamilyProvider');
    return ctx;
}
