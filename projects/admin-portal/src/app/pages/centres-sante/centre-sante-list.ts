import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CentreSanteService } from '../../services/centre-sante.service';
import { RegionService } from '../../services/region.service';
import { CentreSante, TypeCentreSante, StatutCentreSante, TYPE_CENTRE_SANTE_LABELS, STATUT_CENTRE_SANTE_LABELS } from '../../models/centre-sante.models';
import { Region } from '../../models/region.models';

@Component({
    selector: 'app-centre-sante-list',
    templateUrl: './centre-sante-list.html',
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class CentreSanteListComponent implements OnInit {
    centres = signal<CentreSante[]>([]);
    regions = signal<Region[]>([]);
    loading = signal(false);
    error = signal('');
    
    searchNom = signal('');
    filterType = signal<TypeCentreSante | ''>('');
    filterStatut = signal<StatutCentreSante | ''>('');
    filterRegionId = signal('');
    
    // Signaux pour select saisissable
    searchRegion = signal('');
    showRegionDropdown = signal(false);
    
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    showDeleteModal = signal(false);
    centreToDelete: CentreSante | null = null;

    readonly typeCentreLabels = TYPE_CENTRE_SANTE_LABELS;
    readonly statutCentreLabels = STATUT_CENTRE_SANTE_LABELS;
    readonly types = Object.values(TypeCentreSante);
    readonly statuts = Object.values(StatutCentreSante);

    private centreSanteService = inject(CentreSanteService);
    private regionService = inject(RegionService);
    private router = inject(Router);

    ngOnInit() {
        this.loadCentres();
        this.loadRegions();
    }

    rechercher() {
        this.currentPage = 0;
        this.loadCentres();
    }

    reinitialiser() {
        this.searchNom.set('');
        this.filterType.set('');
        this.filterStatut.set('');
        this.filterRegionId.set('');
        this.currentPage = 0;
        this.loadCentres();
    }

    loadRegions() {
        this.regionService.getAllRegions().subscribe({
            next: (regions: Region[]) => this.regions.set(regions),
            error: (err: any) => console.error('Erreur chargement rÃ©gions:', err)
        });
    }

    loadCentres() {
        this.loading.set(true);
        this.error.set('');

        this.centreSanteService.getCentresSante(
            this.currentPage,
            this.pageSize,
            'nom',
            this.filterType() || undefined,
            this.filterStatut() || undefined,
            this.filterRegionId() || undefined,
            this.searchNom() || undefined
        ).subscribe({
            next: (response) => {
                this.centres.set(response.content);
                this.totalElements = response.page.totalElements;
                this.totalPages = response.page.totalPages;
                this.loading.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Erreur lors du chargement des centres de santÃ©');
                this.loading.set(false);
            }
        });
    }

    onFilterChange() {
        this.currentPage = 0;
        this.loadCentres();
    }

    createCentre() {
        this.router.navigate(['/centres-sante/new']);
    }

    viewCentre(id: string) {
        this.router.navigate(['/centres-sante', id]);
    }

    editCentre(id: string) {
        this.router.navigate(['/centres-sante', id, 'edit']);
    }

    openDeleteModal(centre: CentreSante) {
        this.centreToDelete = centre;
        this.showDeleteModal.set(true);
    }

    confirmDelete() {
        if (!this.centreToDelete) return;

        this.centreSanteService.deleteCentreSante(this.centreToDelete.id).subscribe({
            next: () => {
                this.showDeleteModal.set(false);
                this.centreToDelete = null;
                this.loadCentres();
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Erreur lors de la suppression');
                this.showDeleteModal.set(false);
            }
        });
    }

    cancelDelete() {
        this.showDeleteModal.set(false);
        this.centreToDelete = null;
    }

    previousPage() {
        if (this.currentPage > 0) {
            this.currentPage--;
            this.loadCentres();
        }
    }

    nextPage() {
        if (this.currentPage < this.totalPages - 1) {
            this.currentPage++;
            this.loadCentres();
        }
    }

    getStatutClass(statut: StatutCentreSante): string {
        switch (statut) {
            case StatutCentreSante.ACTIF: return 'bg-green-100 text-green-800';
            case StatutCentreSante.INACTIF: return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    }

    // MÃ©thodes pour le select saisissable rÃ©gion
    get filteredRegions(): Region[] {
        const search = this.searchRegion().toLowerCase();
        if (!search) return this.regions();
        return this.regions().filter(r => 
            r.nom?.toLowerCase().includes(search)
        );
    }

    selectRegion(region: Region): void {
        this.filterRegionId.set(region.id);
        this.showRegionDropdown.set(false);
        this.searchRegion.set('');
    }

    toggleRegionDropdown(): void {
        this.showRegionDropdown.set(!this.showRegionDropdown());
        if (this.showRegionDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-region-centre');
                input?.focus();
            }, 100);
        }
    }

    clearRegion(): void {
        this.filterRegionId.set('');
        this.searchRegion.set('');
    }

    getSelectedRegion(): Region | undefined {
        const id = this.filterRegionId();
        if (!id) return undefined;
        return this.regions().find(r => r.id === id);
    }
}

