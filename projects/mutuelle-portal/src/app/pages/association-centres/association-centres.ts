import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { CentreSanteService, CentreSanteMutuelle, PagedResponse } from '../../services/centre-sante.service';

@Component({
    selector: 'app-association-centres',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './association-centres.html',
    styleUrls: ['./association-centres.css']
})
export class AssociationCentresComponent implements OnInit {
    private centreSanteService = inject(CentreSanteService);

    // Signals
    loading = signal(true);
    loadingAssociation = signal(false);
    error = signal<string | null>(null);
    success = signal<string | null>(null);
    
    centres = signal<CentreSanteMutuelle[]>([]);
    selectedCentres = signal<Set<string>>(new Set());
    
    // Pagination
    currentPage = signal(0);
    pageSize = signal(20);
    totalElements = signal(0);
    totalPages = signal(0);

    // Filtres
    searchNom = signal('');
    searchCode = signal('');

    ngOnInit() {
        this.loadCentresDisponibles();
        createIcons({ icons });
    }

    loadCentresDisponibles() {
        this.loading.set(true);
        this.error.set(null);

        this.centreSanteService.getCentresDisponibles(
            this.currentPage(),
            this.pageSize(),
            this.searchNom().trim() || undefined,
            this.searchCode().trim() || undefined
        ).subscribe({
            next: (response: PagedResponse<CentreSanteMutuelle>) => {
                this.centres.set(response.content);
                this.totalElements.set(response.totalElements);
                this.totalPages.set(response.totalPages);
                this.loading.set(false);
                
                setTimeout(() => createIcons({ icons }), 100);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement des centres disponibles');
                this.loading.set(false);
            }
        });
    }

    toggleCentreSelection(centreId: string) {
        const selected = new Set(this.selectedCentres());
        if (selected.has(centreId)) {
            selected.delete(centreId);
        } else {
            selected.add(centreId);
        }
        this.selectedCentres.set(selected);
    }

    isCentreSelected(centreId: string): boolean {
        return this.selectedCentres().has(centreId);
    }

    selectAll() {
        const allIds = new Set(this.centres().map(c => c.id));
        this.selectedCentres.set(allIds);
    }

    deselectAll() {
        this.selectedCentres.set(new Set());
    }

    associerCentresSelectionnes() {
        const selectedIds = Array.from(this.selectedCentres());
        if (selectedIds.length === 0) {
            this.error.set('Veuillez sélectionner au moins un centre');
            return;
        }

        this.loadingAssociation.set(true);
        this.error.set(null);
        this.success.set(null);

        this.centreSanteService.associerCentres(selectedIds).subscribe({
            next: (response) => {
                this.success.set(response.message);
                this.selectedCentres.set(new Set());
                this.loadingAssociation.set(false);
                
                // Recharger les données après 1 seconde
                setTimeout(() => this.loadCentresDisponibles(), 1000);
            },
            error: (err) => {
                this.error.set('Erreur lors de l\'association des centres');
                this.loadingAssociation.set(false);
            }
        });
    }

    rechercher() {
        this.currentPage.set(0);
        this.loadCentresDisponibles();
    }

    reinitialiserFiltres() {
        this.searchNom.set('');
        this.searchCode.set('');
        this.currentPage.set(0);
        this.loadCentresDisponibles();
    }

    goToPage(page: number) {
        this.currentPage.set(page);
        this.loadCentresDisponibles();
    }

    getPages(): number[] {
        const pages: number[] = [];
        for (let i = 0; i < this.totalPages(); i++) {
            pages.push(i);
        }
        return pages;
    }
}
