import { Component, computed, signal, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceMutuelleService, ServiceMutuelle, PagedServicesResponse, CreateServiceRequest, UpdateServiceRequest, TypeServiceMutuelleService, TypeServiceMutuelle, PagedTypesServiceResponse, PackMutuelleService, PackMutuelle } from '@mutuelle/core';
import { NotificationService } from 'ui-kit';
import { createIcons, Pencil, Trash2, Plus, Search, Save, X, Power, ClipboardList, CheckCircle, Star, Inbox, AlertTriangle } from 'lucide';

@Component({
    selector: 'app-prestations-list',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './prestations-list.html'
})
export class PrestationsList implements AfterViewInit {
    private fb = new FormBuilder();
    private readonly serviceMutuelleService = inject(ServiceMutuelleService);
    private readonly typeServiceMutuelleService = inject(TypeServiceMutuelleService);
    private readonly packService = inject(PackMutuelleService);
    private readonly notificationService = inject(NotificationService);

    Math = Math;

    services = signal<ServiceMutuelle[]>([]);
    typesSoins = signal<TypeServiceMutuelle[]>([]);
    packs = signal<PackMutuelle[]>([]);
    searchTerm = signal('');
    editId = signal<string | null>(null);
    deleteConfirmId = signal<string | null>(null);
    isLoading = signal(false);
    isSaving = signal(false);
    isLoadingTypes = signal(false);

    currentPage = signal(0);
    pageSize = signal(10);
    totalElements = signal(0);
    totalPages = signal(0);

    form: FormGroup = this.fb.group({
        libelle: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
        typeServiceId: [''],
        packId: ['standard']  // Valeur par défaut 'standard'
    });

    ngAfterViewInit() {
        setTimeout(() => this.refreshIcons(), 0);
    }

    refreshIcons() {
        createIcons({
            icons: {
                Pencil,
                Trash2,
                Plus,
                Search,
                Save,
                X,
                Power,
                ClipboardList,
                CheckCircle,
                Star,
                Inbox,
                AlertTriangle
            }
        });
    }

    constructor() {
        this.loadServices();
        this.loadTypesSoins();
        this.loadPacks();
    }

    loadTypesSoins() {
        this.isLoadingTypes.set(true);
        this.typeServiceMutuelleService.getTypesService(0, 100, 'libelle,asc')
            .subscribe({
                next: (response: PagedTypesServiceResponse) => {
                    this.typesSoins.set(response.content || []);
                    this.isLoadingTypes.set(false);
                },
                error: (error: any) => {
                    this.isLoadingTypes.set(false);
                }
            });
    }

    loadPacks() {
        this.packService.getPacks(0, 100, 'libelle', 'ASC').subscribe({
            next: (response) => {
                this.packs.set(response.content || []);
            },
            error: (error: any) => {
            }
        });
    }

    loadServices(page: number = 0) {
        this.isLoading.set(true);
        this.serviceMutuelleService.getServices(page, this.pageSize(), 'libelle', 'ASC')
            .subscribe({
                next: (response: PagedServicesResponse) => {
                    this.services.set(response.data || []);
                    this.currentPage.set(response.currentPage);
                    this.totalElements.set(response.totalItems);
                    this.totalPages.set(response.totalPages);
                    this.isLoading.set(false);
                    setTimeout(() => this.refreshIcons(), 0);
                },
                error: (error: any) => {
                    this.notificationService.error('Erreur lors du chargement des services');
                    this.isLoading.set(false);
                }
            });
    }

    totalServices = computed(() => this.totalElements());

    servicesActifs = computed(() => 
        this.services().filter(s => s.statut === 'ACTIVE')
    );

    servicesPersonnalises = computed(() => 
        (this.services() || []).filter(s => !s.estStandard)
    );

    filteredServices = computed(() => {
        const services = this.services() || [];
        const term = this.searchTerm().trim().toLowerCase();
        if (!term) {
            return services;
        }
        return services.filter((service) =>
            service.libelle.toLowerCase().includes(term)
        );
    });

    onSearch(value: string) {
        this.searchTerm.set(value);
    }

    resetForm() {
        this.form.reset({
            libelle: '',
            typeServiceId: '',
            packId: 'standard'
        });
        this.editId.set(null);
    }

    edit(service: ServiceMutuelle) {
        // Trouver le packId à partir du packNom
        let packId = 'standard';
        if (service.packNom) {
            const matchingPack = this.packs().find(p => p.libelle === service.packNom);
            if (matchingPack) {
                packId = matchingPack.id;
            }
        }
        
        this.form.patchValue({
            libelle: service.libelle,
            typeServiceId: service.typeServiceId || '',
            packId: packId
        });
        this.editId.set(service.id);
    }

    remove(id: string) {
        this.deleteConfirmId.set(id);
        setTimeout(() => this.refreshIcons(), 0);
    }

    confirmDelete() {
        const id = this.deleteConfirmId();
        if (!id) return;

        this.serviceMutuelleService.deleteService(id).subscribe({
            next: () => {
                this.notificationService.success('Service supprimé avec succès');
                this.loadServices(this.currentPage());
                if (this.editId() === id) {
                    this.resetForm();
                }
                this.deleteConfirmId.set(null);
            },
            error: (error: any) => {
                this.notificationService.error(error.error?.message || 'Erreur lors de la suppression du service');
                this.deleteConfirmId.set(null);
            }
        });
    }

    cancelDelete() {
        this.deleteConfirmId.set(null);
    }

    toggleStatut(service: ServiceMutuelle) {
        this.serviceMutuelleService.toggleStatut(service.id).subscribe({
            next: () => {
                this.notificationService.success(`Service ${service.statut === 'ACTIVE' ? 'désactivé' : 'activé'} avec succès`);
                this.loadServices(this.currentPage());
            },
            error: (error: any) => {
                this.notificationService.error(error.error?.message || 'Erreur lors du changement de statut');
            }
        });
    }

    submit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.isSaving.set(true);
        const raw = this.form.getRawValue();

        if (this.editId()) {
            // Mise à jour
            const updateData: UpdateServiceRequest = {
                libelle: raw.libelle,
                typeServiceId: raw.typeServiceId || undefined,
                packId: raw.packId !== 'standard' ? raw.packId : undefined
            };

            this.serviceMutuelleService.updateService(this.editId()!, updateData).subscribe({
                next: () => {
                    this.notificationService.success('Service modifié avec succès');
                    this.loadServices(this.currentPage());
                    this.resetForm();
                    this.isSaving.set(false);
                },
                error: (error: any) => {
                    this.notificationService.error(error.error?.message || 'Erreur lors de la modification du service');
                    this.isSaving.set(false);
                }
            });
        } else {
            // Création
            const createData: CreateServiceRequest = {
                libelle: raw.libelle,
                typeServiceId: raw.typeServiceId || undefined,
                packId: raw.packId !== 'standard' ? raw.packId : undefined
            };

            this.serviceMutuelleService.createService(createData).subscribe({
                next: () => {
                    this.notificationService.success('Service créé avec succès');
                    this.loadServices(this.currentPage());
                    this.resetForm();
                    this.isSaving.set(false);
                },
                error: (error: any) => {
                    this.notificationService.error(error.error?.message || 'Erreur lors de la création du service');
                    this.isSaving.set(false);
                }
            });
        }
    }

    statusLabel(service: ServiceMutuelle) {
        return service.statut === 'ACTIVE' ? 'Actif' : 'Inactif';
    }

    typeLabel(service: ServiceMutuelle) {
        return service.estStandard ? 'Standard' : 'Personnalisé';
    }

    canEdit(service: ServiceMutuelle): boolean {
        return true;
    }

    canDelete(service: ServiceMutuelle): boolean {
        return true;
    }

    canToggleStatut(service: ServiceMutuelle): boolean {
        return true;
    }
}
