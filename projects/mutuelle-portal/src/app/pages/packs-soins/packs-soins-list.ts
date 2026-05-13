import { Component, computed, signal, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PackMutuelle, PackMutuelleService, PagedPacksResponse, ServiceMutuelleService, ServiceMutuelle } from '@mutuelle/core';
import { NotificationService } from 'ui-kit';
import { createIcons, Package, Search, Save, X, Pencil, Trash2, Download, Inbox, CheckCircle, XCircle, Plus, Eye, AlertTriangle } from 'lucide';

@Component({
    selector: 'app-packs-soins-list',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './packs-soins-list.html'
})
export class PacksSoinsList implements AfterViewInit {
    private fb = new FormBuilder();
    private readonly packService = inject(PackMutuelleService);
    private readonly serviceMutuelleService = inject(ServiceMutuelleService);
    private readonly notificationService = inject(NotificationService);

    Math = Math;

    packsSoins = signal<PackMutuelle[]>([]);
    servicesDisponibles = signal<ServiceMutuelle[]>([]);
    servicesSelectionnes = signal<ServiceMutuelle[]>([]);
    serviceSelectionne = signal<string>('');
    searchTerm = signal('');
    editId = signal<string | null>(null);
    deleteConfirmId = signal<string | null>(null);
    isLoading = signal(false);
    isSaving = signal(false);
    isLoadingServices = signal(false);
    
    // Pagination
    currentPage = signal(0);
    pageSize = signal(10);
    totalElements = signal(0);
    totalPages = signal(0);

    form: FormGroup = this.fb.group({
        libelle: ['', Validators.required],
        prix: [0, [Validators.required, Validators.min(0)]]
    });

    totalPacks = computed(() => this.totalElements());

    protected filteredPacks = computed(() => {
        const packs = this.packsSoins() || [];
        const term = this.searchTerm().trim().toLowerCase();
        if (!term) {
            return packs;
        }
        const filtered = packs.filter((pack) =>
            pack.libelle.toLowerCase().includes(term)
        );
        return filtered;
    });

    onSearch(value: string) {
        this.searchTerm.set(value);
    }

    constructor() {
        this.loadPacks();
        this.loadServices();
    }

    ngAfterViewInit() {
        setTimeout(() => {
            createIcons({
                icons: {
                    Package,
                    Search,
                    Save,
                    X,
                    Pencil,
                    Trash2,
                    Download,
                    Inbox,
                    CheckCircle,
                    XCircle,
                    Plus,
                    Eye,
                    AlertTriangle
                }
            });
        }, 0);
    }

    loadPacks() {
        this.isLoading.set(true);
        this.packService.getPacks(
            this.currentPage(),
            this.pageSize(),
            'libelle',
            'ASC'
        ).subscribe({
            next: (response: PagedPacksResponse) => {
                this.packsSoins.set(response.content || []);
                this.currentPage.set(response.page.number || 0);
                this.totalElements.set(response.page.totalElements || 0);
                this.totalPages.set(response.page.totalPages || 0);
                this.isLoading.set(false);
                setTimeout(() => {
                    createIcons({
                        icons: {
                            Package,
                            Search,
                            Save,
                            X,
                            Pencil,
                            Trash2,
                            Download,
                            Inbox,
                            CheckCircle,
                            XCircle,
                            Plus
                        }
                    });
                }, 0);
            },
            error: (error: any) => {
                this.notificationService.error('Erreur lors du chargement des packs de soins');
                this.isLoading.set(false);
            }
        });
    }

    loadServices() {
        this.isLoadingServices.set(true);
        this.serviceMutuelleService.getServices(0, 100, 'libelle', 'ASC').subscribe({
            next: (response) => {
                this.servicesDisponibles.set(response.data.filter(s => s.statut === 'ACTIVE'));
                this.isLoadingServices.set(false);
            },
            error: (error: any) => {
                this.notificationService.error('Erreur lors du chargement des services');
                this.isLoadingServices.set(false);
            }
        });
    }

    resetForm() {
        this.form.reset({
            libelle: '',
            prix: 0
        });
        this.servicesSelectionnes.set([]);
        this.editId.set(null);
    }

    edit(pack: PackMutuelle) {
        this.form.patchValue({
            libelle: pack.libelle,
            prix: pack.prix
        });
        this.editId.set(pack.id);
    }

    remove(id: string) {
        this.deleteConfirmId.set(id);
        setTimeout(() => {
            createIcons({
                icons: {
                    Package,
                    Search,
                    Save,
                    X,
                    Pencil,
                    Trash2,
                    Download,
                    Inbox,
                    CheckCircle,
                    XCircle,
                    Plus,
                    Eye,
                    AlertTriangle
                }
            });
        }, 0);
    }

    confirmDelete() {
        const id = this.deleteConfirmId();
        if (!id) return;

        this.packService.deletePack(id).subscribe({
            next: () => {
                this.notificationService.success('Pack de soins supprimÃ© avec succÃ¨s');
                if (this.editId() === id) {
                    this.resetForm();
                }
                this.loadPacks();
                this.deleteConfirmId.set(null);
            },
            error: (error: any) => {
                if (error.status === 409 && error.error?.message) {
                    this.notificationService.error(error.error.message);
                } else {
                    this.notificationService.error('Erreur lors de la suppression du pack');
                }
                this.deleteConfirmId.set(null);
            }
        });
    }

    cancelDelete() {
        this.deleteConfirmId.set(null);
    }

    toggleStatut(pack: PackMutuelle) {
        const action = pack.statut === 'ACTIVE' ? 'dÃ©sactivÃ©' : 'activÃ©';
        this.packService.toggleStatut(pack.id).subscribe({
            next: () => {
                this.notificationService.success(`Pack de soins ${action} avec succÃ¨s`);
                this.loadPacks();
            },
            error: (error: any) => {
                this.notificationService.error('Erreur lors du changement de statut');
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
        const request = {
            libelle: raw.libelle,
            prix: Number(raw.prix)
        };

        const isEdit = !!this.editId();
        const operation = isEdit
            ? this.packService.updatePack(this.editId()!, request)
            : this.packService.createPack(request);

        operation.subscribe({
            next: () => {
                const message = isEdit 
                    ? 'Pack de soins modifiÃ© avec succÃ¨s' 
                    : 'Pack de soins crÃ©Ã© avec succÃ¨s';
                this.notificationService.success(message);
                this.resetForm();
                this.loadPacks();
                this.isSaving.set(false);
            },
            error: (error: any) => {
                const message = isEdit 
                    ? 'Erreur lors de la modification du pack' 
                    : 'Erreur lors de la crÃ©ation du pack';
                this.notificationService.error(message);
                this.isSaving.set(false);
            }
        });
    }

    statusLabel(pack: PackMutuelle) {
        return pack.statut === 'ACTIVE' ? 'Actif' : 'Inactif';
    }

    formatMontant(value: number) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'decimal',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    }

    ajouterService(serviceId: string) {
        if (!serviceId) return;
        
        const service = this.servicesDisponibles().find(s => s.id === serviceId);
        if (!service) return;

        // VÃ©rifier si le service n'est pas dÃ©jÃ  sÃ©lectionnÃ©
        if (this.servicesSelectionnes().some(s => s.id === serviceId)) {
            this.notificationService.error('Ce service est dÃ©jÃ  ajoutÃ© au pack');
            return;
        }

        // Ajouter le service Ã  la liste des sÃ©lectionnÃ©s
        this.servicesSelectionnes.update(services => [...services, service]);

        // Mettre Ã  jour le formControl
        const currentIds = this.form.get('serviceIds')?.value || [];
        this.form.patchValue({
            serviceIds: [...currentIds, serviceId]
        });

        // RÃ©initialiser la sÃ©lection
        this.serviceSelectionne.set('');

        setTimeout(() => {
            createIcons({
                icons: {
                    Package,
                    Search,
                    Save,
                    X,
                    Pencil,
                    Trash2,
                    Download,
                    Inbox,
                    CheckCircle,
                    XCircle,
                    Plus
                }
            });
        }, 0);
    }

    retirerService(serviceId: string) {
        // Retirer le service de la liste des sÃ©lectionnÃ©s
        this.servicesSelectionnes.update(services => services.filter(s => s.id !== serviceId));

        // Mettre Ã  jour le formControl
        const currentIds = this.form.get('serviceIds')?.value || [];
        this.form.patchValue({
            serviceIds: currentIds.filter((id: string) => id !== serviceId)
        });

        setTimeout(() => {
            createIcons({
                icons: {
                    Package,
                    Search,
                    Save,
                    X,
                    Pencil,
                    Trash2,
                    Download,
                    Inbox,
                    CheckCircle,
                    XCircle,
                    Plus,
                    Eye
                }
            });
        }, 0);
    }

    servicesNonSelectionnes = computed(() => {
        const selectionnes = this.servicesSelectionnes();
        const disponibles = this.servicesDisponibles();
        return disponibles.filter(d => !selectionnes.some(s => s.id === d.id));
    });

    exportPacks() {
    }
}

