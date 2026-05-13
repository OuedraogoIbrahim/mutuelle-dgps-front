import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CentreSanteService, CentreSante } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-health-centers',
    templateUrl: './health-centers.html',
    standalone: true,
    imports: [CommonModule, RouterLink]
})
export class HealthCentersComponent implements OnInit {
    healthCenters: CentreSante[] = [];
    loading = false;
    error = '';

    showDeleteModal = false;
    currentItem: CentreSante | null = null;

    private centreSanteService = inject(CentreSanteService);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadHealthCenters();
    }

    loadHealthCenters() {
        this.loading = true;
        this.error = '';

        this.centreSanteService.getAll().subscribe({
            next: (data: CentreSante[]) => {
                this.healthCenters = data || [];
                this.loading = false;
            },
            error: (err: any) => {
                this.error = 'Erreur lors du chargement des centres de santÃ©';
                this.loading = false;
                this.healthCenters = [];
            }
        });
    }

    openDeleteModal(item: CentreSante) {
        this.currentItem = item;
        this.showDeleteModal = true;
    }

    closeModals() {
        this.showDeleteModal = false;
        this.currentItem = null;
    }

    confirmDelete() {
        if (!this.currentItem) return;

        this.centreSanteService.delete(this.currentItem.id).subscribe({
            next: () => {
                this.loadHealthCenters();
                this.closeModals();
                this.notificationService.success('Centre de santÃ© supprimÃ© avec succÃ¨s');
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors de la suppression du centre de santÃ©');
            }
        });
    }
}

