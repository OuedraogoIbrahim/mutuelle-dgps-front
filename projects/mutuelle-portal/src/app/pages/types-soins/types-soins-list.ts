import { Component, computed, signal, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TypeServiceMutuelle, TypeServiceMutuelleService, PagedTypesServiceResponse } from '@mutuelle/core';
import { NotificationService } from 'ui-kit';
import { createIcons, Package, Search, Save, X, Pencil, Trash2, Download, Inbox, AlertTriangle } from 'lucide';

@Component({
    selector: 'app-types-soins-list',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './types-soins-list.html'
})
export class TypesSoinsList implements AfterViewInit {
    private fb = new FormBuilder();
    private readonly typeServiceService = inject(TypeServiceMutuelleService);
    private readonly notificationService = inject(NotificationService);

    Math = Math;

    typesSoins = signal<TypeServiceMutuelle[]>([]);
    searchTerm = signal('');
    editId = signal<string | null>(null);
    deleteConfirmId = signal<string | null>(null);
    isLoading = signal(false);
    isSaving = signal(false);

    // Pagination
    currentPage = signal(0);
    pageSize = signal(10);
    totalElements = signal(0);
    totalPages = signal(0);

    form: FormGroup = this.fb.group({
        libelle: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]]
    });

    totalTypesSoins = computed(() => this.totalElements());

    filteredTypesSoins = computed(() => {
        const term = this.searchTerm().trim().toLowerCase();
        if (!term) {
            return this.typesSoins();
        }
        return this.typesSoins().filter((type) =>
            type.libelle.toLowerCase().includes(term) ||
            type.code.toLowerCase().includes(term)
        );
    });

    onSearch(value: string) {
        this.searchTerm.set(value);
    }

    constructor() {
        this.loadTypesSoins();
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
                    AlertTriangle
                }
            });
        }, 0);
    }

    loadTypesSoins() {
        this.isLoading.set(true);
        this.typeServiceService.getTypesService(
            this.currentPage(),
            this.pageSize(),
            'createdAt,desc'
        ).subscribe({
            next: (response: PagedTypesServiceResponse) => {
                this.typesSoins.set(response.content);
                this.currentPage.set(response.page.number);
                this.totalElements.set(response.page.totalElements);
                this.totalPages.set(response.page.totalPages);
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
                            Inbox
                        }
                    });
                }, 0);
            },
            error: (error: any) => {
                this.notificationService.error('Erreur lors du chargement des types de soins');
                this.isLoading.set(false);
            }
        });
    }

    resetForm() {
        this.form.reset({
            libelle: ''
        });
        this.editId.set(null);
    }

    edit(typeSoin: TypeServiceMutuelle) {
        this.form.patchValue({
            libelle: typeSoin.libelle
        });
        this.editId.set(typeSoin.id);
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
                    AlertTriangle
                }
            });
        }, 0);
    }

    confirmDelete() {
        const id = this.deleteConfirmId();
        if (!id) return;

        this.typeServiceService.deleteTypeService(id).subscribe({
            next: () => {
                this.notificationService.success('Type de soin supprimé avec succès');
                if (this.editId() === id) {
                    this.resetForm();
                }
                this.loadTypesSoins();
                this.deleteConfirmId.set(null);
            },
            error: (error: any) => {
                if (error.status === 409 && error.error?.message) {
                    this.notificationService.error(error.error.message);
                } else {
                    this.notificationService.error('Erreur lors de la suppression du type de soin');
                }
                this.deleteConfirmId.set(null);
            }
        });
    }

    cancelDelete() {
        this.deleteConfirmId.set(null);
    }

    submit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.isSaving.set(true);
        const raw = this.form.getRawValue();
        const request = {
            libelle: raw.libelle.trim()
        };

        const isEdit = !!this.editId();
        const operation = isEdit
            ? this.typeServiceService.updateTypeService(this.editId()!, request)
            : this.typeServiceService.createTypeService(request);

        operation.subscribe({
            next: () => {
                const message = isEdit 
                    ? 'Type de soin modifié avec succès' 
                    : 'Type de soin créé avec succès';
                this.notificationService.success(message);
                this.resetForm();
                this.loadTypesSoins();
                this.isSaving.set(false);
            },
            error: (error: any) => {
                const message = isEdit 
                    ? 'Erreur lors de la modification du type de soin' 
                    : 'Erreur lors de la création du type de soin';
                this.notificationService.error(message);
                this.isSaving.set(false);
            }
        });
    }

    exportTypesSoins() {
    }
}
