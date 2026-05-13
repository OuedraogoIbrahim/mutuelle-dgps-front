import { Component, OnInit, inject, signal, AfterViewInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ConventionService, Convention } from '../../services/convention.service';
import { CentreSanteService, CentreSanteMutuelle } from '../../services/centre-sante.service';
import { NotificationService } from 'ui-kit';
import { ConfirmationModalComponent } from '../../components/confirmation-modal.component';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-conventions-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ConfirmationModalComponent],
    templateUrl: './conventions-list.html'
})
export class ConventionsListComponent implements OnInit, AfterViewInit {
    private conventionService = inject(ConventionService);
    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    // Expose Number to template
    Number = Number;

    conventions = signal<Convention[]>([]);
    loading = signal(true);
    error = signal('');
    
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    Math = Math;

    // Centres de santé
    centresSante = signal<CentreSanteMutuelle[]>([]);
    isLoadingCentres = signal(false);

    // Filtres
    filterReference = signal('');
    filterDateDebut = signal('');
    filterCentreSanteId = signal<string | null>(null);
    filterTaux = signal<number | null>(null);
    searchCentreSante = signal('');
    showCentreDropdown = signal(false);
    selectedCentreSante = signal<CentreSanteMutuelle | null>(null);

    // Computed filtered centres for dropdown
    filteredCentresSante = computed(() => {
        const search = this.searchCentreSante().toLowerCase();
        if (!search) return this.centresSante();
        return this.centresSante().filter(c => 
            c.nom.toLowerCase().includes(search) || 
            c.code.toLowerCase().includes(search)
        );
    });

    // Modal de confirmation
    showDeleteModal = signal(false);
    conventionToDelete: { id: string; reference: string } | null = null;
    deleting = signal(false);

    ngOnInit() {
        this.loadCentresSante();
        this.loadConventions();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadCentresSante(): void {
        this.isLoadingCentres.set(true);
        this.centreSanteService.getCentresSante(0, 1000).subscribe({
            next: (response) => {
                this.centresSante.set(response.content || []);
                this.isLoadingCentres.set(false);
            },
            error: (error: any) => {
                this.isLoadingCentres.set(false);
            }
        });
    }

    loadConventions() {
        this.loading.set(true);
        this.error.set('');

        this.conventionService.getConventions(
            this.currentPage, 
            this.pageSize, 
            this.filterCentreSanteId() || undefined,
            'dateDebut,DESC',
            this.filterReference() || undefined,
            this.filterDateDebut() || undefined,
            this.filterTaux() || undefined
        ).subscribe({
            next: (response) => {
                this.conventions.set(response.content);
                this.totalElements = response.totalElements;
                this.totalPages = response.totalPages;
                this.loading.set(false);
                
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement des conventions');
                this.loading.set(false);
            }
        });
    }

    goToPage(page: number) {
        this.currentPage = page;
        this.loadConventions();
    }

    previousPage() {
        if (this.currentPage > 0) {
            this.currentPage--;
            this.loadConventions();
        }
    }

    nextPage() {
        if (this.currentPage < this.totalPages - 1) {
            this.currentPage++;
            this.loadConventions();
        }
    }

    toggleCentreDropdown(): void {
        this.showCentreDropdown.update(v => !v);
    }

    selectCentreSante(centre: CentreSanteMutuelle): void {
        this.selectedCentreSante.set(centre);
        this.filterCentreSanteId.set(centre.id);
        this.searchCentreSante.set('');
        this.showCentreDropdown.set(false);
        this.currentPage = 0;
        this.loadConventions();
    }

    clearCentreSante(): void {
        this.selectedCentreSante.set(null);
        this.filterCentreSanteId.set(null);
        this.searchCentreSante.set('');
        this.currentPage = 0;
        this.loadConventions();
    }

    applyFilters(): void {
        this.currentPage = 0;
        this.loadConventions();
    }

    resetFilters(): void {
        this.filterReference.set('');
        this.filterDateDebut.set('');
        this.filterCentreSanteId.set(null);
        this.filterTaux.set(null);
        this.selectedCentreSante.set(null);
        this.searchCentreSante.set('');
        this.currentPage = 0;
        this.loadConventions();
    }

    viewDetails(id: string) {
        this.router.navigate(['/conventions', id]);
    }

    editConvention(id: string) {
        this.router.navigate(['/conventions', id, 'edit']);
    }

    deleteConvention(id: string, reference: string) {
        this.conventionToDelete = { id, reference };
        this.showDeleteModal.set(true);
    }

    confirmDelete() {
        if (!this.conventionToDelete) return;

        this.deleting.set(true);
        this.conventionService.deleteConvention(this.conventionToDelete.id).subscribe({
            next: () => {
                this.notificationService.success(`La convention "${this.conventionToDelete!.reference}" a été supprimée avec succès`);
                this.showDeleteModal.set(false);
                this.conventionToDelete = null;
                this.deleting.set(false);
                this.loadConventions();
            },
            error: (err) => {
                this.notificationService.error('Erreur lors de la suppression de la convention');
                this.deleting.set(false);
            }
        });
    }

    cancelDelete() {
        this.showDeleteModal.set(false);
        this.conventionToDelete = null;
    }

    toggleActif(convention: Convention) {
        this.conventionService.toggleActif(convention.id).subscribe({
            next: (updatedConvention) => {
                // Mise à jour de la convention dans la liste
                const updatedConventions = this.conventions().map(c => 
                    c.id === updatedConvention.id ? updatedConvention : c
                );
                this.conventions.set(updatedConventions);
                
                const action = updatedConvention.estActif ? 'activée' : 'désactivée';
                this.notificationService.success(`La convention "${updatedConvention.reference}" a été ${action} avec succès`);
                
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du changement de statut de la convention';
                this.notificationService.error(errorMessage);
            }
        });
    }

    createConvention() {
        this.router.navigate(['/conventions/create']);
    }

    downloadFile(conventionId: string) {
        this.conventionService.downloadConventionFile(conventionId).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `convention_${conventionId}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
            },
            error: (err) => {
                this.notificationService.error('Erreur lors du téléchargement du fichier');
            }
        });
    }

    isExpired(dateFin: string): boolean {
        return new Date(dateFin) < new Date();
    }

    isActive(dateDebut: string, dateFin: string): boolean {
        const now = new Date();
        return new Date(dateDebut) <= now && new Date(dateFin) >= now;
    }

    /**
     * Retourne la classe CSS pour le statut (basé sur estActif)
     */
    getStatusClass(estActif: boolean): string {
        return estActif
            ? 'bg-green-100 text-green-800'
            : 'bg-slate-100 text-slate-600';
    }

    /**
     * Retourne le texte du statut (basé sur estActif)
     */
    getStatusText(estActif: boolean): string {
        return estActif ? 'Activée' : 'Désactivée';
    }
}
