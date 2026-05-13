import { Injectable, computed, signal } from '@angular/core';
import { TypeAdhesionSimple } from 'ui-kit';

export interface SystemeAdhesionItem {
    id: number;
    code: string;
    libelle: string;
    description: string;
    type: TypeAdhesionSimple;
    maxMembres: number | null;
    montant: number;
    montantCotisation: number;
    actif: boolean;
}

@Injectable({ providedIn: 'root' })
export class SystemeAdhesionStore {
    private readonly _systemes = signal<SystemeAdhesionItem[]>([
        {
            id: 1,
            code: 'SYS-001',
            libelle: 'Adhésion Individuelle',
            description: '',
            type: 'INDIVIDUELLE',
            maxMembres: 1,
            montant: 5000,
            montantCotisation: 5000,
            actif: true
        },
        {
            id: 2,
            code: 'SYS-002',
            libelle: 'Adhésion Familiale',
            description: '',
            type: 'FAMILIALE',
            maxMembres: 7,
            montant: 15000,
            montantCotisation: 15000,
            actif: true
        },
        {
            id: 3,
            code: 'SYS-003',
            libelle: 'Adhésion de Groupe',
            description: '',
            type: 'GROUPE',
            maxMembres: null,
            montant: 25000,
            montantCotisation: 25000,
            actif: true
        },
        {
            id: 4,
            code: 'SYS-004',
            libelle: 'Autres systèmes',
            description: '',
            type: 'AUTRE',
            maxMembres: null,
            montant: 10000,
            montantCotisation: 10000,
            actif: false
        }
    ]);

    readonly systemes = this._systemes.asReadonly();
    readonly total = computed(() => this._systemes().length);

    getNextId(): number {
        return Math.max(0, ...this._systemes().map((item) => item.id)) + 1;
    }

    generateNextCode(): string {
        return `SYS-${this.getNextId().toString().padStart(3, '0')}`;
    }

    upsertSysteme(systeme: SystemeAdhesionItem): void {
        const exists = this._systemes().some((item) => item.id === systeme.id);
        if (exists) {
            this._systemes.update((list) =>
                list.map((item) => (item.id === systeme.id ? { ...systeme } : item))
            );
        } else {
            this._systemes.set([...this._systemes(), systeme]);
        }
    }

    removeSysteme(id: number): void {
        this._systemes.update((list) => list.filter((item) => item.id !== id));
    }

    toggleStatut(id: number): void {
        this._systemes.update((list) =>
            list.map((item) =>
                item.id === id ? { ...item, actif: !item.actif } : item
            )
        );
    }

    findByCode(code: string): SystemeAdhesionItem | undefined {
        return this._systemes().find((item) => item.code === code);
    }

    findByType(type: TypeAdhesionSimple): SystemeAdhesionItem | undefined {
        return this._systemes().find((item) => item.type === type);
    }

    findById(id: number): SystemeAdhesionItem | undefined {
        return this._systemes().find((item) => item.id === id);
    }
}
