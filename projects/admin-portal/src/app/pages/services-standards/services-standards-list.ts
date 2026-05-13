import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServiceStandardService } from '../../services/service-standard.service';
import { ServiceStandard, StatutService } from '../../models/service-standard.model';

@Component({
    selector: 'app-services-standards-list',
    templateUrl: './services-standards-list.html',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule]
})
export class ServicesStandardsListComponent implements OnInit {
    services = signal<ServiceStandard[]>([]);
    loading = signal(false);
    error = signal('');

    // Pagination
    page = signal(0);
    size = signal(10);
    totalPages = signal(0);
    totalElements = signal(0);

    // Modals
    showDeleteModal = signal(false);
    selectedService = signal<ServiceStandard | null>(null);
    deleting = signal(false);

    private serviceStandardService = inject(ServiceStandardService);
    private cdr = inject(ChangeDetectorRef);

    ngOnInit() {
        this.loadServices();
    }

    loadServices() {
        this.loading.set(true);
        this.error.set('');

        this.serviceStandardService.getServicesStandards(this.page(), this.size()).subscribe({
            next: (response) => {
                this.services.set(response.content);
                this.totalPages.set(response.totalPages);
                this.totalElements.set(response.totalElements);
                this.loading.set(false);
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement des services standards');
                this.loading.set(false);
            }
        });
    }

    onPageChange(newPage: number) {
        if (newPage >= 0 && newPage < this.totalPages()) {
            this.page.set(newPage);
            this.loadServices();
        }
    }

    openDeleteModal(service: ServiceStandard) {
        this.selectedService.set(service);
        this.showDeleteModal.set(true);
    }

    closeDeleteModal() {
        this.showDeleteModal.set(false);
        this.selectedService.set(null);
    }

    confirmDelete() {
        const service = this.selectedService();
        if (!service) return;

        this.deleting.set(true);

        this.serviceStandardService.deleteServiceStandard(service.id).subscribe({
            next: () => {
                this.deleting.set(false);
                this.closeDeleteModal();
                this.loadServices();
            },
            error: (err) => {
                this.deleting.set(false);
                alert(err.error?.message || 'Erreur lors de la suppression du service');
            }
        });
    }

    getStatutBadgeClass(statut: StatutService): string {
        return statut === 'ACTIVE'
            ? 'px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800'
            : 'px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800';
    }

    getStatutLabel(statut: StatutService): string {
        return statut === 'ACTIVE' ? 'Actif' : 'Inactif';
    }
}

