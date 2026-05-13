import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FederationService } from '../../services/federation.service';
import { Federation } from '../../models/federation.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-federation-list',
    templateUrl: './federation-list.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink]
})
export class FederationListComponent implements OnInit {
    federations: Federation[] = [];
    filteredFederations: Federation[] = [];
    searchQuery = '';
    loading = false;
    error = '';
    Math = Math;

    // Filtres
    filterCode = '';
    filterNom = '';

    // Pagination
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    // Modals
    showDeleteModal = false;
    federationToDelete: Federation | null = null;
    dropdownOpen: string | null = null;

    private federationService = inject(FederationService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadFederations();
    }

    loadFederations() {
        this.loading = true;
        this.error = '';

        const filters: any = {};
        if (this.filterCode.trim()) filters.code = this.filterCode.trim();
        if (this.filterNom.trim()) filters.nom = this.filterNom.trim();

        this.federationService.getAllFederations(this.currentPage, this.pageSize, filters).subscribe({
            next: (response) => {
                if (response.content.length > 0) {
                }
                this.federations = response.content;
                this.totalElements = response.page.totalElements;
                this.totalPages = response.page.totalPages;
                this.applyFilters();
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger les fÃ©dÃ©rations. VÃ©rifiez votre connexion.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    applyFilters() {
        // Pas de filtre cÃ´tÃ© client, on affiche toutes les fÃ©dÃ©rations de la page
        this.filteredFederations = [...this.federations];
    }

    search() {
        this.currentPage = 0;
        this.loadFederations();
    }

    onFilterChange() {
        // Ne rien faire, on attend le clic sur rechercher
    }

    toggleDropdown(id: string) {
        this.dropdownOpen = this.dropdownOpen === id ? null : id;
    }

    viewFederation(id: string) {
        this.router.navigate(['/federations', id]);
        this.dropdownOpen = null;
    }

    editFederation(id: string) {
        this.router.navigate(['/federations', id, 'edit']);
        this.dropdownOpen = null;
    }

    openDeleteModal(federation: Federation) {
        this.federationToDelete = federation;
        this.showDeleteModal = true;
        this.dropdownOpen = null;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
        this.federationToDelete = null;
    }

    confirmDelete() {
        if (!this.federationToDelete?.id) return;

        this.loading = true;
        this.federationService.deleteFederation(this.federationToDelete.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.notificationService.success('FÃ©dÃ©ration supprimÃ©e avec succÃ¨s');
                this.loadFederations();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer la fÃ©dÃ©ration.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    toggleFederationStatus(federation: Federation) {
        if (!federation.id) return;

        this.dropdownOpen = null;
        this.federationService.toggleFederationStatus(federation.id).subscribe({
            next: (updatedFederation) => {
                const index = this.federations.findIndex(f => f.id === federation.id);
                if (index !== -1) {
                    this.federations[index] = updatedFederation;
                    this.applyFilters();
                }
                this.notificationService.success('Statut de la fÃ©dÃ©ration modifiÃ© avec succÃ¨s');
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de modifier le statut.';
                this.notificationService.error(this.error);
                this.cdr.detectChanges();
            }
        });
    }

    createFederation() {
        this.router.navigate(['/federations/new']);
    }

    previousPage() {
        if (this.currentPage > 0) {
            this.currentPage--;
            this.loadFederations();
        }
    }

    nextPage() {
        if (this.currentPage < this.totalPages - 1) {
            this.currentPage++;
            this.loadFederations();
        }
    }

    onSearch() {
        this.currentPage = 0;
        this.loadFederations();
    }

    get filteredFederationsCount() {
        return this.filteredFederations.length;
    }
}

