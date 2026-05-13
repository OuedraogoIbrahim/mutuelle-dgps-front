import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HealthCenterTypeService, HealthCenterType, NotificationService } from 'ui-kit';

@Component({
    selector: 'app-health-center-types',
    templateUrl: './health-center-types.html',
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class HealthCenterTypesComponent implements OnInit {
    types: HealthCenterType[] = [];
    loading = false;
    error = '';

    showModal = false;
    showDeleteModal = false;
    currentItem: HealthCenterType | null = null;
    isEditMode = false;

    formData = {
        code: '',
        libelle: '',
        active: true
    };

    private typeService = inject(HealthCenterTypeService);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadTypes();
    }

    loadTypes() {
        this.loading = true;
        this.error = '';

        this.typeService.getAllTypes().subscribe({
            next: (data: HealthCenterType[]) => {
                this.types = data || [];
                this.loading = false;
            },
            error: (err: any) => {
                this.error = 'Erreur lors du chargement des types';
                this.loading = false;
                this.types = [];
            }
        });
    }

    openAddModal() {
        this.isEditMode = false;
        this.formData = {
            code: '',
            libelle: '',
            active: true
        };
        this.showModal = true;
    }

    openEditModal(item: HealthCenterType) {
        this.isEditMode = true;
        this.currentItem = item;
        this.formData = {
            code: item.code,
            libelle: item.libelle,
            active: item.active
        };
        this.showModal = true;
    }

    openDeleteModal(item: HealthCenterType) {
        this.currentItem = item;
        this.showDeleteModal = true;
    }

    closeModals() {
        this.showModal = false;
        this.showDeleteModal = false;
        this.currentItem = null;
        this.isEditMode = false;
    }

    save() {
        if (!this.formData.code || !this.formData.libelle) {
            this.notificationService.error('Veuillez remplir tous les champs requis');
            return;
        }

        // TODO: Implement create/update when backend endpoints are ready
        this.notificationService.error('FonctionnalitÃ© non implÃ©mentÃ©e - endpoints manquants');
        this.closeModals();
    }

    confirmDelete() {
        if (!this.currentItem?.id) return;

        // TODO: Implement delete when backend endpoint is ready
        this.notificationService.error('Suppression non implÃ©mentÃ©e - endpoint manquant');
        this.closeModals();
    }
}

