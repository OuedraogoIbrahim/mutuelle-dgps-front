import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UnionService } from '../../services/union.service';
import { Union } from '../../models/union.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-union-list',
    templateUrl: './union-list.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink]
})
export class UnionListComponent implements OnInit {
    unions: Union[] = [];
    filteredUnions: Union[] = [];
    searchQuery = '';
    loading = false;
    error = '';
    Math = Math;

    // Filtres
    filterIntitule = '';
    filterCode = '';
    filterStatut = '';

    // Pagination
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    // Modals
    showDeleteModal = false;
    unionToDelete: Union | null = null;
    dropdownOpen: string | null = null;

    private unionService = inject(UnionService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadUnions();
    }

    loadUnions() {
        this.loading = true;
        this.error = '';

        const filters: any = {};
        if (this.filterIntitule.trim()) filters.intitule = this.filterIntitule.trim();
        if (this.filterCode.trim()) filters.code = this.filterCode.trim();
        if (this.filterStatut) filters.statut = this.filterStatut;

        this.unionService.getAllUnions(this.currentPage, this.pageSize, filters).subscribe({
            next: (response) => {
                if (response.content.length > 0) {
                }
                this.unions = response.content;
                this.totalElements = response.page.totalElements;
                this.totalPages = response.page.totalPages;
                this.applyFilters();
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger les unions. VÃ©rifiez votre connexion.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    applyFilters() {
        // Pas de filtre cÃ´tÃ© client, on affiche toutes les unions de la page
        this.filteredUnions = [...this.unions];
    }

    search() {
        this.currentPage = 0;
        this.loadUnions();
    }

    onFilterChange() {
        // Ne rien faire, on attend le clic sur rechercher
    }

    toggleDropdown(id: string) {
        this.dropdownOpen = this.dropdownOpen === id ? null : id;
    }

    viewUnion(id: string) {
        this.router.navigate(['/unions', id]);
        this.dropdownOpen = null;
    }

    editUnion(id: string) {
        this.router.navigate(['/unions', id, 'edit']);
        this.dropdownOpen = null;
    }

    openDeleteModal(union: Union) {
        this.unionToDelete = union;
        this.showDeleteModal = true;
        this.dropdownOpen = null;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
        this.unionToDelete = null;
    }

    confirmDelete() {
        if (!this.unionToDelete?.id) return;

        this.loading = true;
        this.unionService.deleteUnion(this.unionToDelete.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.notificationService.success('Union supprimÃ©e avec succÃ¨s');
                this.loadUnions();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer l\'union.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    toggleUnionStatus(union: Union) {
        if (!union.id) return;

        this.dropdownOpen = null;
        const serviceCall = union.statut 
            ? this.unionService.desactiverUnion(union.id)
            : this.unionService.activerUnion(union.id);

        serviceCall.subscribe({
            next: (updatedUnion) => {
                const index = this.unions.findIndex(u => u.id === union.id);
                if (index !== -1) {
                    this.unions[index] = updatedUnion;
                    this.applyFilters();
                }
                this.notificationService.success(`Union ${updatedUnion.statut ? 'activÃ©e' : 'dÃ©sactivÃ©e'} avec succÃ¨s`);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de modifier le statut.';
                this.notificationService.error(this.error);
                this.cdr.detectChanges();
            }
        });
    }

    createUnion() {
        this.router.navigate(['/unions/new']);
    }

    previousPage() {
        if (this.currentPage > 0) {
            this.currentPage--;
            this.loadUnions();
        }
    }

    nextPage() {
        if (this.currentPage < this.totalPages - 1) {
            this.currentPage++;
            this.loadUnions();
        }
    }

    onSearch() {
        this.currentPage = 0;
        this.loadUnions();
    }

    get filteredUnionsCount() {
        return this.filteredUnions.length;
    }
}

