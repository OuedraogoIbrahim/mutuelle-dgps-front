import {
  Component,
  signal,
  inject,
  OnInit,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  LocaliteAPIService,
  LocaliteAPI,
} from '@mutuelle/core';
import { NotificationService, ModalComponent } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-localite-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModalComponent],
  templateUrl: './localite-list.html',
})
export class LocaliteListComponent implements OnInit, AfterViewInit {
  private localiteService = inject(LocaliteAPIService);
  private fb = inject(FormBuilder);
  private notificationService = inject(NotificationService);

  // Signaux pour gérer l'état
  localites = signal<LocaliteAPI[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);

  // Modal de suppression
  showDeleteModal = signal(false);
  itemToDelete = signal<string | null>(null);

  // Modal de formulaire (création/modification)
  showFormModal = signal(false);

  // Formulaire
  localiteForm: FormGroup;
  isEditing = false;
  editingId: string | null = null;

  constructor() {
    this.localiteForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      code: ['', [Validators.required, Validators.maxLength(50)]],
    });
  }

  ngOnInit(): void {
    this.loadLocalites();
  }

  ngAfterViewInit(): void {
    // Initialiser les icônes Lucide après le rendu de la vue
    createIcons({ icons });
  }

  /**
   * Charge la liste des localités avec pagination
   */
  loadLocalites(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.localiteService
      .getLocalites(this.currentPage(), this.pageSize(), 'nom,asc')
      .subscribe({
        next: (response) => {
          this.localites.set(response.content);
          this.totalPages.set(response.page.totalPages);
          this.totalElements.set(response.page.totalElements);
          this.isLoading.set(false);

          // Ré-initialiser les icônes après le chargement des données
          setTimeout(() => createIcons({ icons }), 100);
        },
        error: (error) => {
          this.errorMessage.set(
            error.error?.message ||
              'Erreur lors du chargement des localités'
          );
          this.isLoading.set(false);
          this.notificationService.error(
            'Erreur lors du chargement des localités'
          );
        },
      });
  }

  /**
   * Change de page
   */
  changePage(page: number): void {
    this.currentPage.set(page);
    this.loadLocalites();
  }

  /**
   * Page précédente
   */
  previousPage(): void {
    if (this.currentPage() > 0) {
      this.changePage(this.currentPage() - 1);
    }
  }

  /**
   * Page suivante
   */
  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.changePage(this.currentPage() + 1);
    }
  }

  /**
   * Ouvre le modal pour ajouter une nouvelle localité
   */
  openAddModal(): void {
    this.resetForm();
    this.showFormModal.set(true);
  }

  /**
   * Édite une localité
   */
  edit(localite: LocaliteAPI): void {
    this.isEditing = true;
    this.editingId = localite.id;
    this.localiteForm.patchValue({
      nom: localite.nom,
      code: localite.code,
    });
    this.showFormModal.set(true);
  }

  /**
   * Prépare la suppression d'une localité
   */
  remove(id: string): void {
    this.itemToDelete.set(id);
    this.showDeleteModal.set(true);
  }

  /**
   * Confirme la suppression
   */
  confirmDelete(): void {
    const id = this.itemToDelete();
    if (!id) return;

    this.localiteService.deleteLocalite(id).subscribe({
      next: () => {
        this.notificationService.success('Localité supprimée avec succès');
        this.showDeleteModal.set(false);
        this.itemToDelete.set(null);
        this.loadLocalites();
      },
      error: (error) => {
        const errorMessage =
          error.error?.message || 'Erreur lors de la suppression';
        this.notificationService.error(errorMessage);
        this.showDeleteModal.set(false);
        this.itemToDelete.set(null);
      },
    });
  }

  /**
   * Annule la suppression
   */
  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.itemToDelete.set(null);
  }

  /**
   * Soumet le formulaire (création ou modification)
   */
  submit(): void {
    if (this.localiteForm.invalid) {
      this.localiteForm.markAllAsTouched();
      return;
    }

    const formValue = this.localiteForm.value;

    if (this.isEditing && this.editingId) {
      // Mise à jour
      this.localiteService
        .updateLocalite(this.editingId, formValue)
        .subscribe({
          next: () => {
            this.notificationService.success(
              'Localité modifiée avec succès'
            );
            this.resetForm();
            this.showFormModal.set(false);
            this.loadLocalites();
          },
          error: (error) => {
            const errorMessage =
              error.error?.message ||
              'Erreur lors de la modification de la localité';
            this.notificationService.error(errorMessage);
          },
        });
    } else {
      // Création
      this.localiteService.createLocalite(formValue).subscribe({
        next: () => {
          this.notificationService.success('Localité créée avec succès');
          this.resetForm();
          this.showFormModal.set(false);
          this.loadLocalites();
        },
        error: (error) => {
          const errorMessage =
            error.error?.message ||
            'Erreur lors de la création de la localité';
          this.notificationService.error(errorMessage);
        },
      });
    }
  }

  /**
   * Réinitialise le formulaire
   */
  resetForm(): void {
    this.localiteForm.reset();
    this.isEditing = false;
    this.editingId = null;
  }

  /**
   * Ferme le modal de formulaire
   */
  closeFormModal(): void {
    this.showFormModal.set(false);
    this.resetForm();
  }

  /**
   * Vérifie si un champ du formulaire est invalide
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.localiteForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
