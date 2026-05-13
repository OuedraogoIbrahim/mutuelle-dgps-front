import { Injectable, signal } from '@angular/core';

export interface PackSoinItem {
    id: number;
    code: string;
    libelle: string;
    montantCotisation: number;
    actif: boolean;
    estPackDeBase?: boolean;
}

@Injectable({ providedIn: 'root' })
export class PacksSoinsStore {
    private packsSoinsSignal = signal<PackSoinItem[]>([
        {
            id: 1,
            code: 'PACK-001',
            libelle: 'Pack de base',
            montantCotisation: 50000,
            actif: true,
            estPackDeBase: true
        },
        {
            id: 2,
            code: 'PACK-002',
            libelle: 'Pack Individuel',
            montantCotisation: 25000,
            actif: true
        },
        {
            id: 3,
            code: 'PACK-003',
            libelle: 'Pack Premium',
            montantCotisation: 100000,
            actif: true
        },
        {
            id: 4,
            code: 'PACK-004',
            libelle: 'Pack Étudiant',
            montantCotisation: 15000,
            actif: true
        },
        {
            id: 5,
            code: 'PACK-005',
            libelle: 'Pack Senior',
            montantCotisation: 35000,
            actif: true
        }
    ]);

    packsSoins = this.packsSoinsSignal.asReadonly();

    getNextId(): number {
        const current = this.packsSoinsSignal();
        if (current.length === 0) return 1;
        return Math.max(...current.map(p => p.id)) + 1;
    }

    generateNextCode(): string {
        const current = this.packsSoinsSignal();
        if (current.length === 0) return 'PACK-001';
        
        const numbers = current
            .map(p => {
                const match = p.code.match(/PACK-(\d+)/);
                return match ? parseInt(match[1], 10) : 0;
            })
            .filter(n => !isNaN(n));
        
        if (numbers.length === 0) return 'PACK-001';
        
        const nextNum = Math.max(...numbers) + 1;
        return `PACK-${nextNum.toString().padStart(3, '0')}`;
    }

    findById(id: number): PackSoinItem | undefined {
        return this.packsSoinsSignal().find(p => p.id === id);
    }

    upsertPackSoin(pack: PackSoinItem) {
        this.packsSoinsSignal.update(items => {
            const index = items.findIndex(p => p.id === pack.id);
            if (index >= 0) {
                const updated = [...items];
                updated[index] = pack;
                return updated;
            } else {
                return [...items, pack];
            }
        });
    }

    removePackSoin(id: number) {
        this.packsSoinsSignal.update(items => items.filter(p => p.id !== id));
    }

    toggleStatut(id: number) {
        this.packsSoinsSignal.update(items =>
            items.map(p => p.id === id ? { ...p, actif: !p.actif } : p)
        );
    }
}
