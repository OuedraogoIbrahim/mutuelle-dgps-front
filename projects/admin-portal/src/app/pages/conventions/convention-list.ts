import { Component, inject, OnInit, AfterViewInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ConventionService } from '../../services/convention.service';
import { ConventionListItem, ConventionSearchParams } from '../../models/convention.models';
import { MutuelleService } from '../../services/mutuelle.service';
import { CentreSanteService } from '../../services/centre-sante.service';
import { NotificationService } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-convention-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './convention-list.html',
})
export class ConventionList implements OnInit, AfterViewInit {
    private conventionService = inject(ConventionService);
    private mutuelleService = inject(MutuelleService);
    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    // Signaux pour gÃ©rer l'Ã©tat
    conventions = signal<ConventionListItem[]>([]);
    mutuelles = signal<any[]>([]);
    centresSante = signal<any[]>([]);
    isLoading = signal(false);
    errorMessage = signal<string | null>(null);

    // Searchable select mutuelle
    searchMutuelle = signal('');
    showMutuelleDropdown = signal(false);
    
    // Searchable select centre de santÃ©
    searchCentreSante = signal('');
    showCentreSanteDropdown = signal(false);

    // Pagination
    currentPage = signal(0);
    pageSize = signal(10);
    totalPages = signal(0);
    totalElements = signal(0);
    hasNext = signal(false);
    hasPrevious = signal(false);

    // Filtres
    filterMutuelleId = signal<string>('');
    filterCentreSanteId = signal<string>('');
    filterDateDebut = signal<string>('');
    sortBy = signal<'createdAt' | 'reference' | 'dateDebut' | 'tauxCouverture'>('createdAt');
    sortDir = signal<'asc' | 'desc'>('desc');

    // Computed pour filtrer les mutuelles
    filteredMutuelles = computed(() => {
        const search = this.searchMutuelle().toLowerCase();
        if (!search) return this.mutuelles();
        return this.mutuelles().filter(m => m.nom.toLowerCase().includes(search));
    });

    // Computed pour filtrer les centres de santÃ©
    filteredCentresSante = computed(() => {
        const search = this.searchCentreSante().toLowerCase();
        if (!search) return this.centresSante();
        return this.centresSante().filter(c => c.nom.toLowerCase().includes(search));
    });

    ngOnInit(): void {
        this.loadMutuelles();
        this.loadCentresSante();
        this.loadConventions();
    }

    ngAfterViewInit(): void {
        setTimeout(() => createIcons({ icons }), 100);
    }

    /**
     * Charge la liste des mutuelles
     */
    loadMutuelles(): void {
        this.mutuelleService.getMutuelles(0, 1000).subscribe({
            next: (response: any) => {
                this.mutuelles.set(response.content);
            },
            error: (error: any) => {
            }
        });
    }

    /**
     * Charge la liste des centres de santÃ©
     */
    loadCentresSante(): void {
        this.centreSanteService.getCentresSante(0, 1000).subscribe({
            next: (response: any) => {
                this.centresSante.set(response.content);
            },
            error: (error: any) => {
            }
        });
    }

    /**
     * Charge la liste des conventions avec pagination et filtres
     */
    loadConventions(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        const params: ConventionSearchParams = {
            page: this.currentPage(),
            size: this.pageSize(),
            sortBy: this.sortBy(),
            sortDir: this.sortDir(),
        };

        if (this.filterMutuelleId()) {
            params.mutuelleId = this.filterMutuelleId();
        }
        if (this.filterCentreSanteId()) {
            params.centreSanteId = this.filterCentreSanteId();
        }
        if (this.filterDateDebut()) {
            params.dateDebut = this.filterDateDebut();
        }

        this.conventionService.getConventions(params).subscribe({
            next: (response) => {
                this.conventions.set(response.conventions);
                this.totalPages.set(response.totalPages);
                this.totalElements.set(response.totalItems);
                this.hasNext.set(response.hasNext);
                this.hasPrevious.set(response.hasPrevious);
                this.isLoading.set(false);

                setTimeout(() => createIcons({ icons }), 100);
            },
            error: (error) => {
                this.errorMessage.set(
                    error.error?.message || 'Erreur lors du chargement des conventions'
                );
                this.isLoading.set(false);
                this.notificationService.error('Erreur lors du chargement des conventions');
            },
        });
    }

    /**
     * Applique les filtres et rÃ©initialise Ã  la premiÃ¨re page
     */
    applyFilters(): void {
        this.currentPage.set(0);
        this.loadConventions();
    }

    /**
     * RÃ©initialise tous les filtres
     */
    resetFilters(): void {
        this.filterMutuelleId.set('');
        this.filterCentreSanteId.set('');
        this.filterDateDebut.set('');
        this.sortBy.set('createdAt');
        this.sortDir.set('desc');
        this.currentPage.set(0);
        this.loadConventions();
    }

    /**
     * Change le tri
     */
    changeSortBy(field: 'createdAt' | 'reference' | 'dateDebut' | 'tauxCouverture'): void {
        if (this.sortBy() === field) {
            // Si mÃªme champ, inverse la direction
            this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
        } else {
            this.sortBy.set(field);
            this.sortDir.set('desc');
        }
        this.loadConventions();
    }

    /**
     * Change de page
     */
    changePage(page: number): void {
        this.currentPage.set(page);
        this.loadConventions();
    }

    /**
     * Page prÃ©cÃ©dente
     */
    previousPage(): void {
        if (this.hasPrevious()) {
            this.changePage(this.currentPage() - 1);
        }
    }

    /**
     * Page suivante
     */
    nextPage(): void {
        if (this.hasNext()) {
            this.changePage(this.currentPage() + 1);
        }
    }

    /**
     * Affiche les dÃ©tails d'une convention
     */
    viewDetails(convention: ConventionListItem): void {
        this.router.navigate(['/conventions', convention.id]);
    }

    /**
     * Formatte un nombre avec 2 dÃ©cimales
     */
    formatPercentage(value: number): string {
        return value.toFixed(1);
    }

    /**
     * Formatte une date au format local
     */
    formatDate(date: string): string {
        if (!date) return 'â€”';
        const d = new Date(date);
        return d.toLocaleDateString('fr-FR');
    }

    /**
     * Retourne la classe CSS pour le statut de la convention (basÃ© sur estActif)
     */
    getStatusClass(estActif: boolean): string {
        return estActif
            ? 'bg-success/10 text-success'
            : 'bg-slate-100 text-slate-600';
    }

    /**
     * Retourne le texte du statut (basÃ© sur estActif)
     */
    getStatusText(estActif: boolean): string {
        return estActif ? 'ActivÃ©e' : 'DÃ©sactivÃ©e';
    }

    // MÃ©thodes pour searchable select mutuelle
    selectMutuelle(mutuelle: any) {
        this.filterMutuelleId.set(mutuelle.id);
        this.searchMutuelle.set('');
        this.showMutuelleDropdown.set(false);
    }

    toggleMutuelleDropdown() {
        this.showMutuelleDropdown.set(!this.showMutuelleDropdown());
        if (this.showMutuelleDropdown()) {
            this.searchMutuelle.set('');
        }
    }

    clearMutuelle() {
        this.filterMutuelleId.set('');
        this.searchMutuelle.set('');
        this.showMutuelleDropdown.set(false);
    }

    getSelectedMutuelle(): string {
        if (!this.filterMutuelleId()) return '';
        const mutuelle = this.mutuelles().find(m => m.id === this.filterMutuelleId());
        return mutuelle?.nom || '';
    }

    // MÃ©thodes pour searchable select centre de santÃ©
    selectCentreSante(centre: any) {
        this.filterCentreSanteId.set(centre.id);
        this.searchCentreSante.set('');
        this.showCentreSanteDropdown.set(false);
    }

    toggleCentreSanteDropdown() {
        this.showCentreSanteDropdown.set(!this.showCentreSanteDropdown());
        if (this.showCentreSanteDropdown()) {
            this.searchCentreSante.set('');
        }
    }

    clearCentreSante() {
        this.filterCentreSanteId.set('');
        this.searchCentreSante.set('');
        this.showCentreSanteDropdown.set(false);
    }

    getSelectedCentreSante(): string {
        if (!this.filterCentreSanteId()) return '';
        const centre = this.centresSante().find(c => c.id === this.filterCentreSanteId());
        return centre?.nom || '';
    }
}

