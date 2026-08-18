import { Component, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProvinceService } from '../../services/province.service';
import { RegionService } from '../../services/region.service';
import { Province } from '../../models/province.models';
import { Region } from '../../models/region.models';
import { NotificationService } from 'ui-kit';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ImportResult = { success: boolean; message: string; createdCount: number; updatedCount: number; skippedCount: number; errors: string[] };

@Component({
    selector: 'app-province-list',
    templateUrl: './province-list.html',
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class ProvinceListComponent implements OnInit {
    provinces: Province[] = [];
    filteredProvinces: Province[] = [];
    regions: Region[] = [];
    searchQuery = '';
    selectedRegionId = '';
    loading = false;
    loadingRegions = false;
    error = '';
    Math = Math;

    // Signaux pour select saisissable
    searchRegion = signal('');
    showRegionDropdown = signal(false);

    // Modals
    showDeleteModal = false;
    provinceToDelete: Province | null = null;
    dropdownOpen: string | null = null;

    // Import Excel
    showImportModal = false;
    importFile: File | null = null;
    importLoading = false;
    importResult: ImportResult | null = null;

    // Export Excel
    exportLoading = false;

    private provinceService = inject(ProvinceService);
    private regionService = inject(RegionService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadRegions();
        this.loadProvinces();
    }

    loadRegions() {
        this.loadingRegions = true;
        this.regionService.getAllRegions().subscribe({
            next: (regions) => {
                this.regions = regions;
                this.loadingRegions = false;
                this.cdr.detectChanges();
            },
            error: () => {
                this.loadingRegions = false;
                this.cdr.detectChanges();
            }
        });
    }

    loadProvinces() {
        this.loading = true;
        this.error = '';

        this.provinceService.getAllProvinces().subscribe({
            next: (provinces) => {
                this.provinces = provinces;
                this.applyFilters();
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: () => {
                this.error = 'Impossible de charger les provinces. Vérifiez votre connexion.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    applyFilters() {
        let filtered = [...this.provinces];

        if (this.searchQuery.trim()) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(p =>
                p.nom.toLowerCase().includes(query) ||
                (p.code && p.code.toLowerCase().includes(query))
            );
        }

        if (this.selectedRegionId) {
            filtered = filtered.filter(p => p.region?.id === this.selectedRegionId);
        }

        filtered.sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }));
        this.filteredProvinces = filtered;
    }

    onFilterChange() {
        this.applyFilters();
    }

    toggleDropdown(id: string) {
        this.dropdownOpen = this.dropdownOpen === id ? null : id;
    }

    viewProvince(id: string) {
        this.router.navigate(['/provinces', id]);
        this.dropdownOpen = null;
    }

    editProvince(id: string) {
        this.router.navigate(['/provinces', id, 'edit']);
        this.dropdownOpen = null;
    }

    openDeleteModal(province: Province) {
        this.provinceToDelete = province;
        this.showDeleteModal = true;
        this.dropdownOpen = null;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
        this.provinceToDelete = null;
    }

    confirmDelete() {
        if (!this.provinceToDelete?.id) return;

        this.loading = true;
        this.provinceService.deleteProvince(this.provinceToDelete.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.notificationService.success('Province supprimée avec succès');
                this.loadProvinces();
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

    createProvince() {
        this.router.navigate(['/provinces/new']);
    }

    // ── Export Excel ──────────────────────────────────────────────────────────

    exportExcel() {
        this.exportLoading = true;
        this.provinceService.exportExcel().subscribe({
            next: (blob: Blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'provinces.xlsx';
                a.click();
                window.URL.revokeObjectURL(url);
                this.exportLoading = false;
                this.notificationService.success('Export Excel réalisé avec succès');
                this.cdr.detectChanges();
            },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            error: (err: any) => {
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
        this.provinceService.importExcel(this.importFile).subscribe({
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            next: (res: any) => {
                this.importLoading = false;
                this.importResult = res as ImportResult;
                if (res.success) {
                    this.notificationService.success(res.message || 'Import réalisé avec succès');
                    this.loadProvinces();
                } else {
                    this.notificationService.error(res.message || 'Des erreurs sont survenues lors de l\'import.');
                }
                this.cdr.detectChanges();
            },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            error: (err: any) => {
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

    get filteredProvincesCount() {
        return this.filteredProvinces.length;
    }

    // ── Select saisissable région ─────────────────────────────────────────────

    get filteredRegions(): Region[] {
        const search = this.searchRegion().toLowerCase();
        if (!search) return this.regions;
        return this.regions.filter(r => r.nom?.toLowerCase().includes(search));
    }

    selectRegion(region: Region): void {
        this.selectedRegionId = region.id;
        this.showRegionDropdown.set(false);
        this.searchRegion.set('');
        this.onFilterChange();
        this.cdr.detectChanges();
    }

    toggleRegionDropdown(): void {
        this.showRegionDropdown.set(!this.showRegionDropdown());
        if (this.showRegionDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-region-province');
                input?.focus();
            }, 100);
        }
    }

    clearRegion(): void {
        this.selectedRegionId = '';
        this.searchRegion.set('');
        this.onFilterChange();
        this.cdr.detectChanges();
    }

    getSelectedRegion(): Region | undefined {
        if (!this.selectedRegionId) return undefined;
        return this.regions.find(r => r.id === this.selectedRegionId);
    }
}
