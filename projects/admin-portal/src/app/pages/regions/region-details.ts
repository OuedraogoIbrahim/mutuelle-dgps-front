import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { RegionService } from '../../services/region.service';
import { Region } from '../../models/region.models';
import { SuccessModalComponent } from '../../components/success-modal/success-modal.component';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-region-details',
    templateUrl: './region-details.html',
    standalone: true,
    imports: [CommonModule, RouterLink, SuccessModalComponent]
})
export class RegionDetailsComponent implements OnInit {
    region: Region | null = null;
    loading = false;
    error = '';

    // Modals
    showDeleteModal = false;
    showSuccessModal = false;
    successMessage = '';

    private regionService = inject(RegionService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadRegion(id);
        }
    }

    loadRegion(id: string) {
        this.loading = true;
        this.error = '';

        this.regionService.getRegionById(id).subscribe({
            next: (region) => {
                this.region = region;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger la rÃ©gion.';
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
        if (!this.region?.id) return;

        this.regionService.deleteRegion(this.region.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.successMessage = 'RÃ©gion supprimÃ©e avec succÃ¨s';
                this.cdr.detectChanges();
                setTimeout(() => {
                    this.showSuccessModal = true;
                    this.cdr.detectChanges();
                }, 100);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer la rÃ©gion.';
                this.notificationService.error(this.error);
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    editRegion() {
        if (this.region?.id) {
            this.router.navigate(['/regions', this.region.id, 'edit']);
        }
    }

    closeSuccessModal() {
        this.showSuccessModal = false;
        if (this.successMessage.includes('supprimÃ©e')) {
            this.router.navigate(['/regions']);
        }
    }
}

