import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RegionService, ProvinceService, CommuneService, RegionDto, ProvinceDto, CommuneDto, NotificationService } from 'ui-kit';

@Component({
    selector: 'app-localities',
    templateUrl: './localities.html',
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class LocalitiesComponent implements OnInit {
    activeTab: 'regions' | 'provinces' | 'communes' = 'regions';

    // Regions
    regions: RegionDto[] = [];
    regionsLoading = false;
    regionsError = '';

    // Provinces
    provinces: ProvinceDto[] = [];
    provincesLoading = false;
    provincesError = '';

    // Communes
    communes: CommuneDto[] = [];
    communesLoading = false;
    communesError = '';

    // Modals
    showAddModal = false;
    showEditModal = false;
    showDeleteModal = false;
    currentItem: any = null;

    // Form
    // Form
    formData: any = {
        nom: '',
        regionId: '',
        provinceId: '',
        type: 'URBAINE',
        active: true
    };

    private regionService = inject(RegionService);
    private provinceService = inject(ProvinceService);
    private communeService = inject(CommuneService);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadRegions();
    }

    switchTab(tab: 'regions' | 'provinces' | 'communes') {
        this.activeTab = tab;
        if (tab === 'regions' && this.regions.length === 0) {
            this.loadRegions();
        } else if (tab === 'provinces' && this.provinces.length === 0) {
            this.loadProvinces();
        } else if (tab === 'communes' && this.communes.length === 0) {
            this.loadCommunes();
        }
    }

    loadRegions() {
        this.regionsLoading = true;
        this.regionsError = '';

        this.regionService.getRegions().subscribe({
            next: (regions: RegionDto[]) => {
                this.regions = regions || [];
                this.regionsLoading = false;
            },
            error: (err: any) => {
                this.regionsError = err.error?.message || err.message || 'Erreur lors du chargement des rÃ©gions';
                this.regionsLoading = false;
                this.regions = [];
            },
            complete: () => { this.regionsLoading = false; }
        });
    }

    loadProvinces() {
        this.provincesLoading = true;
        this.provincesError = '';

        this.provinceService.getProvinces().subscribe({
            next: (provinces: ProvinceDto[]) => {
                this.provinces = provinces || [];
                this.provincesLoading = false;
            },
            error: (err: any) => {
                this.provincesError = err.error?.message || err.message || 'Erreur lors du chargement des provinces';
                this.provincesLoading = false;
                this.provinces = [];
            },
            complete: () => { this.provincesLoading = false; }
        });
    }

    loadCommunes() {
        this.communesLoading = true;
        this.communesError = '';

        this.communeService.getCommunes().subscribe({
            next: (communes: CommuneDto[]) => {
                this.communes = communes || [];
                this.communesLoading = false;
            },
            error: (err: any) => {
                this.communesError = err.error?.message || err.message || 'Erreur lors du chargement des communes';
                this.communesLoading = false;
                this.communes = [];
            },
            complete: () => { this.communesLoading = false; }
        });
    }

    openAddModal() {
        this.formData = { nom: '', regionId: '', provinceId: '', type: 'URBAINE' };

        // Load dependencies if needed
        if (this.activeTab === 'provinces' && this.regions.length === 0) {
            this.loadRegions();
        }
        if (this.activeTab === 'communes' && this.provinces.length === 0) {
            this.loadProvinces();
        }

        this.showAddModal = true;
    }

    openEditModal(item: any) {
        this.currentItem = item;
        this.formData = { ...item };

        // Load dependencies if needed
        if (this.activeTab === 'provinces' && this.regions.length === 0) {
            this.loadRegions();
        }
        if (this.activeTab === 'communes' && this.provinces.length === 0) {
            this.loadProvinces();
        }

        this.showEditModal = true;
    }

    openDeleteModal(item: any) {
        this.currentItem = item;
        this.showDeleteModal = true;
    }

    closeModals() {
        this.showAddModal = false;
        this.showEditModal = false;
        this.showDeleteModal = false;
        this.currentItem = null;
    }

    isFormValid(): boolean {
        if (!this.formData.nom || !this.formData.nom.trim()) {
            this.notificationService.error('Le nom est obligatoire');
            return false;
        }

        if (this.activeTab === 'provinces') {
            if (!this.formData.regionId) {
                this.notificationService.error('La rÃ©gion est obligatoire');
                return false;
            }
        }

        if (this.activeTab === 'communes') {
            if (!this.formData.provinceId) {
                this.notificationService.error('La province est obligatoire');
                return false;
            }
            if (!this.formData.type) {
                this.notificationService.error('Le type est obligatoire');
                return false;
            }
        }

        return true;
    }

    saveItem() {
        if (!this.isFormValid()) return;

        if (this.activeTab === 'regions') {
            if (this.showAddModal) {
                this.regionService.createRegion(this.formData).subscribe({
                    next: () => {
                        this.notificationService.success('RÃ©gion crÃ©Ã©e avec succÃ¨s');
                        this.loadRegions();
                        this.closeModals();
                    },
                    error: (err) => {
                        this.notificationService.error(err.error?.message || 'Ã‰chec de la crÃ©ation');
                    }
                });
            } else if (this.showEditModal && this.currentItem) {
                this.regionService.updateRegion(this.currentItem.id, this.formData).subscribe({
                    next: () => {
                        this.notificationService.success('RÃ©gion modifiÃ©e avec succÃ¨s');
                        this.loadRegions();
                        this.closeModals();
                    },
                    error: (err) => {
                        this.notificationService.error(err.error?.message || 'Ã‰chec de la modification');
                    }
                });
            }
        } else if (this.activeTab === 'provinces') {
            if (this.showAddModal) {
                this.provinceService.createProvince(this.formData).subscribe({
                    next: () => {
                        this.notificationService.success('Province crÃ©Ã©e avec succÃ¨s');
                        this.loadProvinces();
                        this.closeModals();
                    },
                    error: (err) => {
                        this.notificationService.error(err.error?.message || 'Ã‰chec de la crÃ©ation');
                    }
                });
            } else if (this.showEditModal && this.currentItem) {
                this.provinceService.updateProvince(this.currentItem.id, this.formData).subscribe({
                    next: () => {
                        this.notificationService.success('Province modifiÃ©e avec succÃ¨s');
                        this.loadProvinces();
                        this.closeModals();
                    },
                    error: (err) => {
                        this.notificationService.error(err.error?.message || 'Ã‰chec de la modification');
                    }
                });
            }
        } else if (this.activeTab === 'communes') {
            if (this.showAddModal) {
                this.communeService.createCommune(this.formData).subscribe({
                    next: () => {
                        this.notificationService.success('Commune crÃ©Ã©e avec succÃ¨s');
                        this.loadCommunes();
                        this.closeModals();
                    },
                    error: (err) => {
                        this.notificationService.error(err.error?.message || 'Ã‰chec de la crÃ©ation');
                    }
                });
            } else if (this.showEditModal && this.currentItem) {
                this.communeService.updateCommune(this.currentItem.id, this.formData).subscribe({
                    next: () => {
                        this.notificationService.success('Commune modifiÃ©e avec succÃ¨s');
                        this.loadCommunes();
                        this.closeModals();
                    },
                    error: (err) => {
                        this.notificationService.error(err.error?.message || 'Ã‰chec de la modification');
                    }
                });
            }
        }
    }

    confirmDelete() {
        if (!this.currentItem) return;

        if (this.activeTab === 'regions') {
            this.regionService.deleteRegion(this.currentItem.id).subscribe({
                next: () => {
                    this.loadRegions();
                    this.closeModals();
                    this.notificationService.success('RÃ©gion supprimÃ©e avec succÃ¨s');
                },
                error: (err) => {
                    this.notificationService.error(err.error?.message || 'Erreur lors de la suppression de la rÃ©gion');
                }
            });
        } else if (this.activeTab === 'provinces') {
            this.provinceService.deleteProvince(this.currentItem.id).subscribe({
                next: () => {
                    this.loadProvinces();
                    this.closeModals();
                    this.notificationService.success('Province supprimÃ©e avec succÃ¨s');
                },
                error: (err) => {
                    this.notificationService.error(err.error?.message || 'Erreur lors de la suppression de la province');
                }
            });
        } else if (this.activeTab === 'communes') {
            this.communeService.deleteCommune(this.currentItem.id).subscribe({
                next: () => {
                    this.loadCommunes();
                    this.closeModals();
                    this.notificationService.success('Commune supprimÃ©e avec succÃ¨s');
                },
                error: (err) => {
                    this.notificationService.error(err.error?.message || 'Erreur lors de la suppression de la commune');
                }
            });
        }
    }

    get currentData() {
        if (this.activeTab === 'regions') return this.regions;
        if (this.activeTab === 'provinces') return this.provinces;
        return this.communes;
    }

    get isLoading() {
        if (this.activeTab === 'regions') return this.regionsLoading;
        if (this.activeTab === 'provinces') return this.provincesLoading;
        return this.communesLoading;
    }

    get error() {
        if (this.activeTab === 'regions') return this.regionsError;
        if (this.activeTab === 'provinces') return this.provincesError;
        return this.communesError;
    }
    getRegionName(id: string): string {
        const region = this.regions.find(r => r.id === id);
        return region ? region.nom : '-';
    }

    getProvinceName(id: string): string {
        const province = this.provinces.find(p => p.id === id);
        return province ? province.nom : '-';
    }
}

