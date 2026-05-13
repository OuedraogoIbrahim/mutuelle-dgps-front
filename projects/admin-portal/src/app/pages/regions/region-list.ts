import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RegionService } from '../../services/region.service';
import { NotificationService } from 'ui-kit';
import { Region } from '../../models/region.models';

@Component({
    selector: 'app-region-list',
    templateUrl: './region-list.html',
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class RegionListComponent implements OnInit {
    regions: Region[] = [];
    filteredRegions: Region[] = [];
    searchQuery = '';
    loading = false;
    error = '';
    Math = Math;

    // Modals
    showDeleteModal = false;
    regionToDelete: Region | null = null;
    dropdownOpen: string | null = null;

    private regionService = inject(RegionService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadRegions();
    }

    loadRegions() {
        this.loading = true;
        this.error = '';

        this.regionService.getAllRegions().subscribe({
            next: (regions) => {
                this.regions = regions;
                this.applyFilters();
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger les rÃ©gions. VÃ©rifiez votre connexion.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    applyFilters() {
        let filtered = [...this.regions];

        // Search filter
        if (this.searchQuery.trim()) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(r =>
                r.nom.toLowerCase().includes(query) ||
                r.code.toLowerCase().includes(query)
            );
        }

        // Trier par ordre alphabÃ©tique
        filtered.sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }));

        this.filteredRegions = filtered;
    }

    onFilterChange() {
        this.applyFilters();
    }

    toggleDropdown(id: string) {
        this.dropdownOpen = this.dropdownOpen === id ? null : id;
    }

    viewRegion(id: string) {
        this.router.navigate(['/regions', id]);
        this.dropdownOpen = null;
    }

    editRegion(id: string) {
        this.router.navigate(['/regions', id, 'edit']);
        this.dropdownOpen = null;
    }

    openDeleteModal(region: Region) {
        this.regionToDelete = region;
        this.showDeleteModal = true;
        this.dropdownOpen = null;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
        this.regionToDelete = null;
    }

    confirmDelete() {
        if (!this.regionToDelete?.id) return;

        this.loading = true;
        this.regionService.deleteRegion(this.regionToDelete.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.notificationService.success('RÃ©gion supprimÃ©e avec succÃ¨s');
                this.loadRegions();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer la rÃ©gion.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    createRegion() {
        this.router.navigate(['/regions/new']);
    }

    get filteredRegionsCount() {
        return this.filteredRegions.length;
    }
}

