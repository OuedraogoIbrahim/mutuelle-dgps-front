import { Component, OnInit, AfterViewInit, inject, signal, computed, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ComptabiliteService } from './comptabilite.service';
import { NatureOperationResponse } from './comptabilite.models';
import { NotificationService } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-comptabilite-natures',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './comptabilite-natures.html'
})
export class ComptabiliteNatures implements OnInit, AfterViewInit {
  private comptabiliteService = inject(ComptabiliteService);
  private fb = inject(FormBuilder);
  private notificationService = inject(NotificationService);

  natures = signal<NatureOperationResponse[]>([]);
  loading = signal(true);
  error = signal('');
  showForm = signal(false);
  editingId = signal<number | null>(null);

  form!: FormGroup;

  filtreType = signal<'TOUS' | 'RECETTE' | 'DEPENSE'>('TOUS');

  naturesFiltered = computed(() => {
    const type = this.filtreType();
    const items = this.natures();
    if (type === 'TOUS') return items;
    return items.filter(n => n.sens === type);
  });

  constructor() {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(50)]],
      intitule: ['', [Validators.required, Validators.maxLength(100)]],
      sens: ['DEPENSE', Validators.required],
      description: ['', Validators.maxLength(255)]
    });
  }

  ngOnInit(): void {
    this.loadNatures();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  loadNatures(): void {
    this.loading.set(true);
    this.error.set('');
    this.comptabiliteService.getNatures().subscribe({
      next: (data) => {
        this.natures.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors du chargement des natures');
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const formValue = this.form.value;
    const editId = this.editingId();

    if (editId !== null) {
      // UPDATE - exclure le code de la requête (immutable)
      const { code, ...updateData } = formValue;
      this.comptabiliteService.updateNature(editId, updateData).subscribe({
        next: (updatedNature) => {
          this.notificationService.success('Nature modifiée avec succès');
          // Recharger la page après un délai pour que la notification soit visible
          setTimeout(() => {
            location.reload();
          }, 500);
        },
        error: (err: any) => {
          const errorMessage = this.handleError(err, 'de modification');
          this.notificationService.error(errorMessage);
        }
      });
    } else {
      // CREATE
      this.comptabiliteService.createNature(formValue).subscribe({
        next: (newNature) => {
          this.notificationService.success('Nature créée avec succès');
          // Recharger la page après un délai pour que la notification soit visible
          setTimeout(() => {
            location.reload();
          }, 500);
        },
        error: (err: any) => {
          const errorMessage = this.handleError(err, 'de création');
          this.notificationService.error(errorMessage);
        }
      });
    }
  }

  editNature(nature: NatureOperationResponse): void {
    this.editingId.set(nature.id);
    this.form.patchValue({
      code: nature.code,
      intitule: nature.intitule,
      sens: nature.sens,
      description: nature.description || ''
    });
    // Désactiver le champ code en mode édition
    this.form.get('code')?.disable();
    this.showForm.set(true);
  }

  toggleNatureStatus(id: number, currentStatus: boolean): void {
    const newStatus = !currentStatus;
    const action = newStatus ? 'Activation' : 'Désactivation';
    const confirmMsg = newStatus 
      ? 'Êtes-vous sûr de vouloir activer cette nature ?' 
      : 'Êtes-vous sûr de vouloir désactiver cette nature ?';
    
    if (!confirm(confirmMsg)) return;

    this.comptabiliteService.toggleNatureStatus(id).subscribe({
      next: (updatedNature) => {
        const currentNatures = this.natures();
        if (Array.isArray(currentNatures)) {
          this.natures.set(currentNatures.map(n => n.id === id ? updatedNature : n));
        }
        this.notificationService.success(`Nature ${action.toLowerCase()}e avec succès`);
        // Recharger la page après un délai pour que la notification soit visible
        setTimeout(() => {
          location.reload();
        }, 500);
      },
      error: (err: any) => {
        const errorMessage = this.handleError(err, `d'${action.toLowerCase()}`);
        this.notificationService.error(errorMessage);
      }
    });
  }

  deleteNature(id: number): void {
    if (!confirm('Êtes-vous sûr de vouloir désactiver cette nature ?')) return;

    this.comptabiliteService.deleteNature(id).subscribe({
      next: () => {
        const currentNatures = this.natures();
        if (Array.isArray(currentNatures)) {
          this.natures.set(currentNatures.map(n => n.id === id ? { ...n, estActif: false } : n));
        }
        this.notificationService.success('Nature désactivée');
      },
      error: (err: any) => {
        const errorMessage = this.handleError(err, 'de désactivation');
        this.notificationService.error(errorMessage);
      }
    });
  }

  cancelForm(): void {
    this.form.reset({ sens: 'DEPENSE' });
    // Réactiver le champ code
    this.form.get('code')?.enable();
    this.showForm.set(false);
    this.editingId.set(null);
  }

  setFiltreType(type: string): void {
    const validTypes: ('TOUS' | 'RECETTE' | 'DEPENSE')[] = ['TOUS', 'RECETTE', 'DEPENSE'];
    if (validTypes.includes(type as 'TOUS' | 'RECETTE' | 'DEPENSE')) {
      this.filtreType.set(type as 'TOUS' | 'RECETTE' | 'DEPENSE');
    }
  }

  /**
   * Traite les erreurs du serveur et retourne un message utilisateur approprié
   */
  private handleError(err: any, context: string = ''): string {
    let errorMessage = 'Une erreur est survenue';
    
    // Erreur de validation (400 avec structure errors)
    if (err.status === 400 && err.error?.errors) {
      const validationErrors = err.error.errors;
      const errorMessages = Object.entries(validationErrors)
        .map(([key, value]) => `${key}: ${value}`)
        .join('\n');
      errorMessage = 'Erreur de validation:\n' + errorMessages;
    }
    // Erreur métier (409, 422, etc. avec message)
    else if (err.error?.message) {
      errorMessage = err.error.message;
    }
    // Erreur réseau ou serveur
    else if (err.status >= 500) {
      errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
    }
    
    return errorMessage;
  }
}
