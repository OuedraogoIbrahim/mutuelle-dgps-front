import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { UnionService, FederationService, Union, Federation } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-unions',
    templateUrl: './unions.html',
    standalone: true,
    imports: [CommonModule, RouterLink]
})
export class UnionsComponent implements OnInit {
    unions: Union[] = [];
    federations: Federation[] = [];
    loading = false;
    error = '';

    showDeleteModal = false;
    currentItem: Union | null = null;

    private unionService = inject(UnionService);
    private federationService = inject(FederationService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);

    ngOnInit() {
        this.loadUnions();
        this.loadFederations();
    }

    loadUnions() {
        this.loading = true;
        this.error = '';

        this.unionService.getAll().subscribe({
            next: (data: Union[]) => {
                this.unions = data || [];
                this.loading = false;
            },
            error: (err: any) => {
                this.error = 'Erreur lors du chargement des unions';
                this.loading = false;
                this.unions = [];
            }
        });
    }

    loadFederations() {
        this.federationService.getAll().subscribe({
            next: (data: Federation[]) => {
                this.federations = data || [];
            },
            error: (err: any) => {
            }
        });
    }

    openDeleteModal(item: Union) {
        this.currentItem = item;
        this.showDeleteModal = true;
    }

    closeModals() {
        this.showDeleteModal = false;
        this.currentItem = null;
    }

    confirmDelete() {
        if (!this.currentItem) return;

        this.unionService.delete(this.currentItem.id!).subscribe({
            next: () => {
                this.loadUnions();
                this.closeModals();
                this.notificationService.success('Union supprimÃ©e avec succÃ¨s');
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors de la suppression de l\'union');
            }
        });
    }

    getFederationName(federationId: string): string {
        const federation = this.federations.find(f => f.id === federationId);
        return federation ? federation.nom : '-';
    }
}

