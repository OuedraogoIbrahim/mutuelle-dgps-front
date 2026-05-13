import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProvinceService } from '../../services/province.service';
import { Province } from '../../models/province.models';
import { SuccessModalComponent } from '../../components/success-modal/success-modal.component';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-province-details',
    templateUrl: './province-details.html',
    standalone: true,
    imports: [CommonModule, SuccessModalComponent]
})
export class ProvinceDetailsComponent implements OnInit {
    province: Province | null = null;
    loading = false;
    error = '';
    showDeleteModal = false;
    showSuccessModal = false;
    successMessage = '';

    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private provinceService = inject(ProvinceService);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.route.params.subscribe(params => {
            if (params['id']) {
                this.loadProvince(params['id']);
            }
        });
    }

    loadProvince(id: string) {
        this.loading = true;
        this.error = '';

        this.provinceService.getProvinceById(id).subscribe({
            next: (province) => {
                this.province = province;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger la province.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    editProvince() {
        if (this.province?.id) {
            this.router.navigate(['/provinces', this.province.id, 'edit']);
        }
    }

    openDeleteModal() {
        this.showDeleteModal = true;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
    }

    confirmDelete() {
        if (!this.province?.id) return;

        this.loading = true;
        this.provinceService.deleteProvince(this.province.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.successMessage = 'Province supprimÃ©e avec succÃ¨s';
                this.cdr.detectChanges();
                setTimeout(() => {
                    this.showSuccessModal = true;
                    this.cdr.detectChanges();
                }, 100);
                setTimeout(() => {
                    this.router.navigate(['/provinces']);
                }, 1500);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer la province.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    backToList() {
        this.router.navigate(['/provinces']);
    }

    closeSuccessModal() {
        this.showSuccessModal = false;
    }
}

