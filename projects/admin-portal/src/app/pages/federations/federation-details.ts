import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FederationService } from '../../services/federation.service';
import { Federation } from '../../models/federation.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-federation-details',
    templateUrl: './federation-details.html',
    standalone: true,
    imports: [CommonModule, RouterLink]
})
export class FederationDetailsComponent implements OnInit {
    federation: Federation | null = null;
    loading = false;
    error = '';

    // Modals
    showDeleteModal = false;

    private federationService = inject(FederationService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadFederation(id);
        }
    }

    loadFederation(id: string) {
        this.loading = true;
        this.error = '';

        this.federationService.getFederationById(id).subscribe({
            next: (federation) => {
                this.federation = federation;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger la fÃ©dÃ©ration.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    openDeleteModal() {
        this.showDeleteModal = true;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
    }

    confirmDelete() {
        if (!this.federation?.id) return;

        this.federationService.deleteFederation(this.federation.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.notificationService.success('FÃ©dÃ©ration supprimÃ©e avec succÃ¨s');
                setTimeout(() => {
                    this.router.navigate(['/federations']);
                }, 1000);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer la fÃ©dÃ©ration.';
                this.notificationService.error(this.error);
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    editFederation() {
        if (this.federation?.id) {
            this.router.navigate(['/federations', this.federation.id, 'edit']);
        }
    }
}

