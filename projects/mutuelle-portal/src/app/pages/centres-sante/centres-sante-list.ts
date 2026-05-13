import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CentreSanteService, CentreSanteMutuelle, TYPE_CENTRE_SANTE_LABELS, STATUT_CENTRE_SANTE_LABELS, TypeCentreSante } from '../../services/centre-sante.service';
import { NotificationService } from 'ui-kit';
import { ConfirmationModalComponent } from '../../components/confirmation-modal.component';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-centres-sante-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ConfirmationModalComponent],
    templateUrl: './centres-sante-list.html'
})
export class CentresSanteListComponent implements OnInit, AfterViewInit {
    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    centres = signal<CentreSanteMutuelle[]>([]);
    centresFiltered = signal<CentreSanteMutuelle[]>([]);
    loading = signal(true);
    error = signal('');
    
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    // Filtres
    filterNom = '';
    filterCode = '';
    filterType = '';

    Math = Math; // Expose Math pour le template

    typesCentreSante = Object.values(TypeCentreSante);
    typeCentreSanteLabels = TYPE_CENTRE_SANTE_LABELS;
    statutCentreSanteLabels = STATUT_CENTRE_SANTE_LABELS;

    // Modal de confirmation
    showDeleteModal = signal(false);
    centreToDelete: { id: string; nom: string } | null = null;
    deleting = signal(false);

    ngOnInit() {
        this.loadCentres();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadCentres() {
        this.loading.set(true);
        this.error.set('');

        this.centreSanteService.getCentresSante(this.currentPage, this.pageSize).subscribe({
            next: (response) => {
                this.centres.set(response.content);
                this.applyFilters();
                this.totalElements = response.totalElements;
                this.totalPages = response.totalPages;
                this.loading.set(false);
                
                // Réinitialiser les icônes après le rendu
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement des centres de santé');
                this.loading.set(false);
            }
        });
    }

    goToPage(page: number) {
        this.currentPage = page;
        this.loadCentres();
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

    viewDetails(id: string) {
        this.router.navigate(['/centres-sante', id]);
    }

    editCentre(id: string) {
        this.router.navigate(['/centres-sante', id, 'edit']);
    }

    deleteCentre(id: string, nom: string) {
        this.centreToDelete = { id, nom };
        this.showDeleteModal.set(true);
    }

    confirmDelete() {
        if (!this.centreToDelete) return;

        this.deleting.set(true);
        this.centreSanteService.deleteCentreSante(this.centreToDelete.id).subscribe({
            next: () => {
                this.notificationService.success(`Le centre "${this.centreToDelete!.nom}" a été supprimé avec succès`);
                this.showDeleteModal.set(false);
                this.centreToDelete = null;
                this.deleting.set(false);
                this.loadCentres();
            },
            error: (err) => {
                this.notificationService.error('Erreur lors de la suppression du centre de santé');
                this.deleting.set(false);
            }
        });
    }

    cancelDelete() {
        this.showDeleteModal.set(false);
        this.centreToDelete = null;
    }

    applyFilters() {
        let filtered = this.centres();

        // Filtre par nom
        if (this.filterNom) {
            const nomLower = this.filterNom.toLowerCase();
            filtered = filtered.filter(c => c.nom.toLowerCase().includes(nomLower));
        }

        // Filtre par code
        if (this.filterCode) {
            const codeLower = this.filterCode.toLowerCase();
            filtered = filtered.filter(c => c.code.toLowerCase().includes(codeLower));
        }

        // Filtre par type
        if (this.filterType) {
            filtered = filtered.filter(c => c.type === this.filterType);
        }

        this.centresFiltered.set(filtered);
        setTimeout(() => createIcons({ icons }), 0);
    }

    resetFilters() {
        this.filterNom = '';
        this.filterCode = '';
        this.filterType = '';
        this.applyFilters();
    }

    createCentre() {
        this.router.navigate(['/centres-sante/create']);
    }
}
