import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CommuneService } from '../../services/commune.service';
import { Commune } from '../../models/commune.models';
import { SuccessModalComponent } from '../../components/success-modal/success-modal.component';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-commune-details',
    templateUrl: './commune-details.html',
    standalone: true,
    imports: [CommonModule, SuccessModalComponent]
})
export class CommuneDetailsComponent implements OnInit {
    commune: Commune | null = null;
    loading = false;
    error = '';
    showDeleteModal = false;
    showSuccessModal = false;
    successMessage = '';

    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private communeService = inject(CommuneService);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.route.params.subscribe(params => {
            if (params['id']) {
                this.loadCommune(params['id']);
            }
        });
    }

    loadCommune(id: string) {
        this.loading = true;
        this.error = '';

        this.communeService.getCommuneById(id).subscribe({
            next: (commune) => {
                this.commune = commune;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger la commune.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    editCommune() {
        if (this.commune?.id) {
            this.router.navigate(['/communes', this.commune.id, 'edit']);
        }
    }

    openDeleteModal() {
        this.showDeleteModal = true;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
    }

    confirmDelete() {
        if (!this.commune?.id) return;

        this.loading = true;
        this.communeService.deleteCommune(this.commune.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.successMessage = 'Commune supprimÃ©e avec succÃ¨s';
                this.cdr.detectChanges();
                setTimeout(() => {
                    this.showSuccessModal = true;
                    this.cdr.detectChanges();
                }, 100);
                setTimeout(() => {
                    this.router.navigate(['/communes']);
                }, 1500);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer la commune.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    backToList() {
        this.router.navigate(['/communes']);
    }

    closeSuccessModal() {
        this.showSuccessModal = false;
    }
}

