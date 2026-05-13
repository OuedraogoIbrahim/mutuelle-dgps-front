import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FederationService, Federation } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-federations',
    templateUrl: './federations.html',
    standalone: true,
    imports: [CommonModule, RouterLink]
})
export class FederationsComponent implements OnInit {
    federations: Federation[] = [];
    loading = false;
    error = '';

    showDeleteModal = false;
    currentItem: Federation | null = null;

    private federationService = inject(FederationService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);

    ngOnInit() {
        this.loadFederations();
    }

    loadFederations() {
        this.loading = true;
        this.error = '';

        this.federationService.getAll().subscribe({
            next: (data: Federation[]) => {
                this.federations = data || [];
                this.loading = false;
            },
            error: (err: any) => {
                this.error = 'Erreur lors du chargement des fÃ©dÃ©rations';
                this.loading = false;
                this.federations = [];
            }
        });
    }

    openDeleteModal(item: Federation) {
        this.currentItem = item;
        this.showDeleteModal = true;
    }

    closeModals() {
        this.showDeleteModal = false;
        this.currentItem = null;
    }

    confirmDelete() {
        if (!this.currentItem) return;

        this.federationService.delete(this.currentItem.id!).subscribe({
            next: () => {
                this.loadFederations();
                this.closeModals();
                this.notificationService.success('FÃ©dÃ©ration supprimÃ©e avec succÃ¨s');
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors de la suppression de la fÃ©dÃ©ration');
            }
        });
    }
}

