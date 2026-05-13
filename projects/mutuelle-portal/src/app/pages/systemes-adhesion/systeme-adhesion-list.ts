import { Component, computed, signal, inject, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { 
    SystemeAdhesionAPI as SystemeAdhesion, 
    CreateSystemeAdhesionRequest, 
    UpdateSystemeAdhesionRequest,
    SystemeAdhesionAPIService as SystemeAdhesionService,
    AuthService
} from '@mutuelle/core';
import { NotificationService, ModalComponent } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-systeme-adhesion-list',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, ModalComponent],
    templateUrl: './systeme-adhesion-list.html'
})
export class SystemeAdhesionList implements OnInit, AfterViewInit {
    private fb = new FormBuilder();
    private readonly systemeService = inject(SystemeAdhesionService);
    private readonly authService = inject(AuthService);
    private readonly notificationService = inject(NotificationService);

    mutuelleId: string | null = null;
    systemes = signal<SystemeAdhesion[]>([]);
    
    // Pagination
    currentPage = signal(0);
    pageSize = signal(10);
    totalElements = signal(0);
    totalPages = signal(0);
    
    // UI state
    isLoading = signal(false);
    searchTerm = signal('');
    editId = signal<string | null>(null);
    errorMessage = signal<string | null>(null);
    
    // Modal de confirmation
    showDeleteModal = signal(false);
    itemToDelete = signal<string | null>(null);

    form: FormGroup = this.fb.group({
        libelle: ['', Validators.required],
        nombreMaxMembres: [1, [Validators.required, Validators.min(1)]],
        montantAdhesion: [0, [Validators.required, Validators.min(0)]],
        // montantCotisation: [0, [Validators.required, Validators.min(0)]],  // Temporairement désactivé
        statut: ['ACTIF']
    });

    totalSystemes = computed(() => this.totalElements());

    filteredSystemes = computed(() => {
        const term = this.searchTerm().trim().toLowerCase();
        if (!term) {
            return this.systemes();
        }
        return this.systemes().filter((sys) =>
            sys.libelle.toLowerCase().includes(term) ||
            sys.code.toLowerCase().includes(term)
        );
    });

    ngOnInit() {
        // Récupérer le mutuelleId depuis l'utilisateur connecté
        this.authService.currentUser$.subscribe(user => {
            if (user?.mutuelleId) {
                this.mutuelleId = user.mutuelleId;
                this.loadSystemes();
            }
        });
    }

    ngAfterViewInit() {
        // Initialiser les icônes Lucide
        createIcons({ icons });
    }

    loadSystemes() {
        this.isLoading.set(true);
        this.errorMessage.set(null);
        
        this.systemeService.getSystemesAdhesion(
            this.currentPage(),
            this.pageSize()
        ).subscribe({
            next: (response) => {
                this.systemes.set(response.content);
                this.totalElements.set(response.page.totalElements);
                this.totalPages.set(response.page.totalPages);
                this.isLoading.set(false);
                setTimeout(() => createIcons({ icons }), 100);
            },
            error: (error) => {
                this.errorMessage.set('Impossible de charger les systèmes d\'adhésion');
                this.isLoading.set(false);
            }
        });
    }

    onSearch(value: string) {
        this.searchTerm.set(value);
        // Note: La recherche est locale sur les données déjà chargées
        // Pour une recherche côté serveur, il faudrait ajouter un paramètre à l'API
    }

    resetForm() {
        this.form.reset({
            libelle: '',
            description: '',
            nombreMaxMembres: 1,
            montantAdhesion: 0,
            // montantCotisation: 0,  // Temporairement désactivé
            coutPersonneSupplementaire: 0,
            statut: 'ACTIF'
        });
        this.editId.set(null);
    }

    edit(systeme: SystemeAdhesion) {
        this.form.patchValue({
            libelle: systeme.libelle,
            description: systeme.description || '',
            nombreMaxMembres: systeme.nombreMaxMembres,
            montantAdhesion: systeme.montantAdhesion,
            // montantCotisation: systeme.montantCotisation,  // Temporairement désactivé
            coutPersonneSupplementaire: systeme.coutPersonneSupplementaire || 0,
            statut: systeme.statut
        });
        this.editId.set(systeme.id);
    }

    remove(id: string) {
        this.itemToDelete.set(id);
        this.showDeleteModal.set(true);
    }

    confirmDelete() {
        const id = this.itemToDelete();
        if (!id) return;
        
        this.systemeService.desactiverSystemeAdhesion(id).subscribe({
            next: () => {
                this.notificationService.success('Système d\'adhésion désactivé avec succès');
                this.loadSystemes();
                if (this.editId() === id) {
                    this.resetForm();
                }
                this.showDeleteModal.set(false);
                this.itemToDelete.set(null);
                setTimeout(() => createIcons({ icons }), 100);
            },
            error: (error) => {
                this.notificationService.error('Impossible de désactiver le système d\'adhésion');
                this.showDeleteModal.set(false);
            }
        });
    }

    cancelDelete() {
        this.showDeleteModal.set(false);
        this.itemToDelete.set(null);
    }

    toggleStatut(systeme: SystemeAdhesion) {        
        const nouveauStatut: 'ACTIF' | 'INACTIF' = systeme.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';
        
        this.systemeService.toggleStatut(systeme.id, nouveauStatut).subscribe({
            next: () => {
                this.notificationService.success(`Statut changé en ${nouveauStatut}`);
                this.loadSystemes();
            },
            error: (error) => {
                this.notificationService.error('Impossible de modifier le statut');
            }
        });
    }

    submit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const formValue = this.form.getRawValue();
        
        if (this.editId()) {
            // Mode édition
            const updateDto: UpdateSystemeAdhesionRequest = {
                libelle: formValue.libelle,
                description: formValue.description || undefined,
                nombreMaxMembres: Number(formValue.nombreMaxMembres),
                montantAdhesion: Number(formValue.montantAdhesion),
                // montantCotisation: Number(formValue.montantCotisation),  // Temporairement désactivé
                coutPersonneSupplementaire: Number(formValue.coutPersonneSupplementaire) || undefined,
                statut: formValue.statut
            };
            
            this.systemeService.updateSystemeAdhesion(
                this.editId()!,
                updateDto
            ).subscribe({
                next: () => {
                    this.notificationService.success('Système d\'adhésion modifié avec succès');
                    this.loadSystemes();
                    this.resetForm();
                },
                error: (error) => {
                    this.notificationService.error('Impossible de mettre à jour le système d\'adhésion');
                }
            });
        } else {
            // Mode création
            const createDto: CreateSystemeAdhesionRequest = {
                libelle: formValue.libelle,
                description: formValue.description || undefined,
                nombreMaxMembres: Number(formValue.nombreMaxMembres),
                montantAdhesion: Number(formValue.montantAdhesion),
                // montantCotisation: Number(formValue.montantCotisation),  // Temporairement désactivé
                coutPersonneSupplementaire: Number(formValue.coutPersonneSupplementaire) || undefined,
                statut: formValue.statut
            };
            
            this.systemeService.createSystemeAdhesion(createDto).subscribe({
                next: () => {
                    this.notificationService.success('Système d\'adhésion créé avec succès');
                    this.loadSystemes();
                    this.resetForm();
                },
                error: (error) => {
                    this.notificationService.error('Impossible de créer le système d\'adhésion');
                }
            });
        }
    }

    // Pagination
    previousPage() {
        if (this.currentPage() > 0) {
            this.currentPage.set(this.currentPage() - 1);
            this.loadSystemes();
        }
    }

    nextPage() {
        if (this.currentPage() < this.totalPages() - 1) {
            this.currentPage.set(this.currentPage() + 1);
            this.loadSystemes();
        }
    }

    goToPage(page: number) {
        if (page >= 0 && page < this.totalPages()) {
            this.currentPage.set(page);
            this.loadSystemes();
        }
    }

    formatMaxMembres(value: number | null) {
        if (value === null || value <= 0) {
            return 'Illimité';
        }
        return value.toString();
    }

    formatMontant(value: number) {
        if (!value) {
            return '—';
        }
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF',
            maximumFractionDigits: 0
        }).format(value);
    }

    statusLabel(systeme: SystemeAdhesion) {
        return systeme.statut === 'ACTIF' ? 'Actif' : 'Inactif';
    }

    exportSystemes() {
        // TODO: Implémenter l'export réel si nécessaire
    }
}
