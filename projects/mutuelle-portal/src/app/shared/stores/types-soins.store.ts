import { Injectable, signal, computed } from '@angular/core';

export interface TypeSoinItem {
    id: number;
    code: string;
    libelle: string;
    ordreAffichage: number;
    actif: boolean;
}

@Injectable({ providedIn: 'root' })
export class TypesSoinsStore {
    private typesSoinsSignal = signal<TypeSoinItem[]>([
        {
            id: 1,
            code: 'TS-001',
            libelle: 'Consultation Générale',
            ordreAffichage: 1,
            actif: true
        },
        {
            id: 2,
            code: 'TS-002',
            libelle: 'Consultation Spécialisée',
            ordreAffichage: 2,
            actif: true
        },
        {
            id: 3,
            code: 'TS-003',
            libelle: 'Hospitalisation',
            ordreAffichage: 3,
            actif: true
        },
        {
            id: 4,
            code: 'TS-004',
            libelle: 'Chirurgie',
            ordreAffichage: 4,
            actif: true
        },
        {
            id: 5,
            code: 'TS-005',
            libelle: 'Examens Médicaux',
            ordreAffichage: 5,
            actif: true
        }
    ]);

    typesSoins = this.typesSoinsSignal.asReadonly();

    getNextId(): number {
        const current = this.typesSoinsSignal();
        if (current.length === 0) return 1;
        return Math.max(...current.map(t => t.id)) + 1;
    }

    generateNextCode(): string {
        const current = this.typesSoinsSignal();
        if (current.length === 0) return 'TS-001';
        
        const numbers = current
            .map(t => {
                const match = t.code.match(/TS-(\d+)/);
                return match ? parseInt(match[1], 10) : 0;
            })
            .filter(n => !isNaN(n));
        
        if (numbers.length === 0) return 'TS-001';
        
        const nextNum = Math.max(...numbers) + 1;
        return `TS-${nextNum.toString().padStart(3, '0')}`;
    }

    getNextOrdre(): number {
        const current = this.typesSoinsSignal();
        if (current.length === 0) return 1;
        return Math.max(...current.map(t => t.ordreAffichage)) + 1;
    }

    findById(id: number): TypeSoinItem | undefined {
        return this.typesSoinsSignal().find(t => t.id === id);
    }

    upsertTypeSoin(typeSoin: TypeSoinItem) {
        this.typesSoinsSignal.update(items => {
            const index = items.findIndex(t => t.id === typeSoin.id);
            if (index >= 0) {
                const updated = [...items];
                updated[index] = typeSoin;
                return updated.sort((a, b) => a.ordreAffichage - b.ordreAffichage);
            } else {
                return [...items, typeSoin].sort((a, b) => a.ordreAffichage - b.ordreAffichage);
            }
        });
    }

    removeTypeSoin(id: number) {
        this.typesSoinsSignal.update(items => items.filter(t => t.id !== id));
    }

    toggleStatut(id: number) {
        this.typesSoinsSignal.update(items =>
            items.map(t => t.id === id ? { ...t, actif: !t.actif } : t)
        );
    }
}
