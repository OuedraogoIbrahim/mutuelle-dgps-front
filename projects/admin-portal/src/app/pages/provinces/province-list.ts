import { Component, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProvinceService } from '../../services/province.service';
import { RegionService } from '../../services/region.service';
import { Province } from '../../models/province.models';
import { Region } from '../../models/region.models';
import { NotificationService } from 'ui-kit';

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
            error: (err) => {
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
            error: (err) => {
                this.error = 'Impossible de charger les provinces. VÃ©rifiez votre connexion.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    applyFilters() {
        let filtered = [...this.provinces];

        // Search filter
        if (this.searchQuery.trim()) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(p => 
                p.nom.toLowerCase().includes(query) || 
                (p.code && p.code.toLowerCase().includes(query))
            );
        }

        // Region filter
        if (this.selectedRegionId) {
            filtered = filtered.filter(p => p.region?.id === this.selectedRegionId);
        }

        // Trier par ordre alphabÃ©tique
        filtered.sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }));

        this.filteredProvinces = filtered;
    }

    onFilterChange() {
        this.applyFilters();
    }

    viewProvince(id: string) {
        this.router.navigate(['/provinces', id]);
    }

    editProvince(id: string) {
        this.router.navigate(['/provinces', id, 'edit']);
    }

    openDeleteModal(province: Province) {
        this.provinceToDelete = province;
        this.showDeleteModal = true;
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
                this.notificationService.success('Province supprimÃ©e avec succÃ¨s');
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

    get filteredProvincesCount() {
        return this.filteredProvinces.length;
    }

    // MÃ©thodes pour le select saisissable rÃ©gion
    get filteredRegions(): Region[] {
        const search = this.searchRegion().toLowerCase();
        if (!search) return this.regions;
        return this.regions.filter(r => 
            r.nom?.toLowerCase().includes(search)
        );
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

