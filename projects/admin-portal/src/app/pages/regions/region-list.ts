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

    // Import Excel
    showImportModal = false;
    importFile: File | null = null;
    importLoading = false;
    importResult: { success: boolean; message: string; createdCount: number; updatedCount: number; skippedCount: number; errors: string[] } | null = null;

    // Export Excel
    exportLoading = false;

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
                this.error = 'Impossible de charger les régions. Vérifiez votre connexion.';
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

        // Trier par ordre alphabétique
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
                this.notificationService.success('Région supprimée avec succès');
                this.loadRegions();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer la région.';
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

    // ── Export Excel ──────────────────────────────────────────────────────────
    exportExcel() {
        this.exportLoading = true;
        this.regionService.exportExcel().subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'regions.xlsx';
                a.click();
                window.URL.revokeObjectURL(url);
                this.exportLoading = false;
                this.notificationService.success('Export Excel réalisé avec succès');
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.exportLoading = false;
                this.notificationService.error(err.error?.message || 'Erreur lors de l\'export Excel.');
                this.cdr.detectChanges();
            }
        });
    }

    // ── Import Excel ──────────────────────────────────────────────────────────
    openImportModal() {
        this.showImportModal = true;
        this.importFile = null;
        this.importResult = null;
    }

    closeImportModal() {
        this.showImportModal = false;
        this.importFile = null;
        this.importResult = null;
    }

    onImportFileChange(event: Event) {
        const input = event.target as HTMLInputElement;
        this.importFile = input.files?.[0] ?? null;
        this.importResult = null;
    }

    confirmImport() {
        if (!this.importFile) return;
        this.importLoading = true;
        this.importResult = null;
        this.regionService.importExcel(this.importFile).subscribe({
            next: (res) => {
                this.importLoading = false;
                this.importResult = res;
                if (res.success) {
                    this.notificationService.success(res.message || 'Import réalisé avec succès');
                    this.loadRegions();
                } else {
                    this.notificationService.error(res.message || 'Des erreurs sont survenues lors de l\'import.');
                }
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.importLoading = false;
                this.importResult = {
                    success: false,
                    message: err.error?.message || 'Erreur lors de l\'import Excel.',
                    createdCount: 0,
                    updatedCount: 0,
                    skippedCount: 0,
                    errors: err.error?.errors || []
                };
                this.notificationService.error(this.importResult!.message);
                this.cdr.detectChanges();
            }
        });
    }

    get filteredRegionsCount() {
        return this.filteredRegions.length;
    }
}
