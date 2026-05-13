import { Injectable, signal } from '@angular/core';

export interface PrestationItem {
    id: number;
    code: string;
    libelle: string;
    packSoinId: number;
    actif: boolean;
}

@Injectable({ providedIn: 'root' })
export class PrestationsStore {
    private prestationsSignal = signal<PrestationItem[]>([
        {
            id: 1,
            code: 'PREST-001',
            libelle: 'Consultation Générale',
            packSoinId: 1,
            actif: true
        },
        {
            id: 2,
            code: 'PREST-002',
            libelle: 'Consultation Spécialisée Cardiologie',
            packSoinId: 1,
            actif: true
        },
        {
            id: 3,
            code: 'PREST-003',
            libelle: 'Hospitalisation Standard',
            packSoinId: 2,
            actif: true
        },
        {
            id: 4,
            code: 'PREST-004',
            libelle: 'Chirurgie Ambulatoire',
            packSoinId: 3,
            actif: true
        },
        {
            id: 5,
            code: 'PREST-005',
            libelle: 'Analyse Sanguine Complète',
            packSoinId: 1,
            actif: true
        },
        {
            id: 6,
            code: 'PREST-006',
            libelle: 'Radiographie Standard',
            packSoinId: 2,
            actif: true
        }
    ]);

    prestations = this.prestationsSignal.asReadonly();

    getNextId(): number {
        const current = this.prestationsSignal();
        if (current.length === 0) return 1;
        return Math.max(...current.map(p => p.id)) + 1;
    }

    generateNextCode(): string {
        const current = this.prestationsSignal();
        if (current.length === 0) return 'PREST-001';
        
        const numbers = current
            .map(p => {
                const match = p.code.match(/PREST-(\d+)/);
                return match ? parseInt(match[1], 10) : 0;
            })
            .filter(n => !isNaN(n));
        
        if (numbers.length === 0) return 'PREST-001';
        
        const nextNum = Math.max(...numbers) + 1;
        return `PREST-${nextNum.toString().padStart(3, '0')}`;
    }

    findById(id: number): PrestationItem | undefined {
        return this.prestationsSignal().find(p => p.id === id);
    }

    upsertPrestation(prestation: PrestationItem) {
        this.prestationsSignal.update(items => {
            const index = items.findIndex(p => p.id === prestation.id);
            if (index >= 0) {
                const updated = [...items];
                updated[index] = prestation;
                return updated;
            } else {
                return [...items, prestation];
            }
        });
    }

    removePrestation(id: number) {
        this.prestationsSignal.update(items => items.filter(p => p.id !== id));
    }

    toggleStatut(id: number) {
        this.prestationsSignal.update(items =>
            items.map(p => p.id === id ? { ...p, actif: !p.actif } : p)
        );
    }
}
