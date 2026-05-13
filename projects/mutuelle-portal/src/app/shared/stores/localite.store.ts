import { Injectable, computed, signal } from '@angular/core';

export interface LocaliteItem {
    id: number;
    code: string;
    nom: string;
}

@Injectable({ providedIn: 'root' })
export class LocaliteStore {
    private readonly _localites = signal<LocaliteItem[]>([
        { id: 1, code: 'LOC-001', nom: 'Ouagadougou' },
        { id: 2, code: 'LOC-002', nom: 'Bobo-Dioulasso' },
        { id: 3, code: 'LOC-003', nom: 'Koudougou' },
        { id: 4, code: 'LOC-004', nom: 'Banfora' },
        { id: 5, code: 'LOC-005', nom: 'Fada N\'Gourma' },
        { id: 6, code: 'LOC-006', nom: 'Tenkodogo' }
    ]);

    readonly localites = this._localites.asReadonly();
    readonly total = computed(() => this._localites().length);

    getNextId(): number {
        return Math.max(0, ...this._localites().map((item) => item.id)) + 1;
    }

    addLocalite(nom: string): LocaliteItem {
        const value = nom.trim();
        if (!value) {
            throw new Error('Le nom de la localité est requis');
        }
        const id = this.getNextId();
        const code = `LOC-${id.toString().padStart(3, '0')}`;
        const item: LocaliteItem = { id, code, nom: value };
        this._localites.set([...this._localites(), item]);
        return item;
    }

    addLocaliteWithCode(code: string, nom: string): LocaliteItem {
        const codeValue = code.trim();
        const nomValue = nom.trim();
        if (!codeValue || !nomValue) {
            throw new Error('Le code et le nom de la localité sont requis');
        }
        const id = this.getNextId();
        const item: LocaliteItem = { id, code: codeValue, nom: nomValue };
        this._localites.set([...this._localites(), item]);
        return item;
    }

    updateLocalite(id: number, changes: Partial<LocaliteItem>): LocaliteItem | null {
        let updated: LocaliteItem | null = null;
        this._localites.update((list) =>
            list.map((item) => {
                if (item.id === id) {
                    updated = { ...item, ...changes } as LocaliteItem;
                    return updated;
                }
                return item;
            })
        );
        return updated;
    }

    removeLocalite(id: number): void {
        this._localites.update((list) => list.filter((item) => item.id !== id));
    }

    setLocalites(items: LocaliteItem[]): void {
        this._localites.set([...items]);
    }

    findByCode(code: string | null | undefined): LocaliteItem | undefined {
        if (!code) {
            return undefined;
        }
        return this._localites().find((item) => item.code === code);
    }

    findByName(name: string | null | undefined): LocaliteItem | undefined {
        if (!name) {
            return undefined;
        }
        const lower = name.trim().toLowerCase();
        if (!lower) {
            return undefined;
        }
        return this._localites().find((item) => item.nom.toLowerCase() === lower);
    }
}
