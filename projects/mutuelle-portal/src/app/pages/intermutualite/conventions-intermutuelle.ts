import { Component, OnInit, AfterViewInit, inject, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IntermutualiteService } from './intermutualite.service';
import { ConventionIntermutuelle, ConventionListResponse, Mutuelle } from './intermutualite.models';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-conventions-intermutuelle',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './conventions-intermutuelle.html',
  styleUrl: './conventions-intermutuelle.css'
})
export class ConventionsIntermutuelleComponent implements OnInit, AfterViewInit {
  private intermutualiteService = inject(IntermutualiteService);
  private fb = inject(FormBuilder);

  // Signaux pour gérer l'état
  conventions = signal<ConventionIntermutuelle[]>([]);
  mutuelles = signal<Mutuelle[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);

  // Modals
  showCreateModal = signal(false);
  showDetailsModal = signal(false);
  selectedConvention = signal<ConventionIntermutuelle | null>(null);

  // Formulaires
  createForm!: FormGroup;
  editForm!: FormGroup;
  editingId = signal<string | null>(null);

  // Recherche mutuelles
  searchMutuelles = signal('');

  ngOnInit(): void {
    this.initializeForms();
    this.loadConventions();
    this.loadMutuelles();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  private initializeForms(): void {
    // Formulaire création
    this.createForm = this.fb.group({
      mutuelleIds: [[], [Validators.required, Validators.minLength(1)]],
      dateSignature: ['', [Validators.required]]
    });

    // Formulaire édition
    this.editForm = this.fb.group({
      dateSignature: ['', [Validators.required]]
    });
  }

  loadConventions(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const sort = 'dateSignature,desc';

    this.intermutualiteService.getConventions(
      this.currentPage(),
      this.pageSize(),
      sort
    ).subscribe({
      next: (response: ConventionListResponse) => {
        this.conventions.set(response.content);
        this.totalPages.set(response.totalPages);
        this.totalElements.set(response.totalElements);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        this.errorMessage.set('Impossible de charger les conventions');
        this.isLoading.set(false);
      }
    });
  }

  loadMutuelles(): void {
    this.intermutualiteService.getMutuelles(0, 100).subscribe({
      next: (response) => {
        this.mutuelles.set(response.content);
      },
      error: (error: any) => {
        this.errorMessage.set('Impossible de charger la liste des mutuelles');
      }
    });
  }

  openCreateModal(): void {
    this.createForm.reset();
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
    setTimeout(() => {
      this.createForm.reset();
      this.searchMutuelles.set('');
    }, 300);
  }

  onCreateSubmit(): void {
    if (this.createForm.invalid) {
      this.errorMessage.set('Veuillez remplir tous les champs requis');
      return;
    }

    this.isLoading.set(true);
    const formValue = this.createForm.value;

    this.intermutualiteService.createConventions({
      mutuelleIds: formValue.mutuelleIds,
      dateSignature: formValue.dateSignature
    }).subscribe({
      next: (response) => {
        
        this.successMessage.set(`${response.successes.length} convention(s) créée(s) avec succès`);
        this.isLoading.set(false);
        this.closeCreateModal();
        setTimeout(() => this.loadConventions(), 500);
      },
      error: (error: any) => {
        const errorMsg = error.error?.message || 'Erreur lors de la création des conventions';
        this.errorMessage.set(errorMsg);
        this.isLoading.set(false);
      }
    });
  }

  openDetailsModal(convention: ConventionIntermutuelle): void {
    this.selectedConvention.set(convention);
    this.editingId.set(null);
    this.showDetailsModal.set(true);
  }

  closeDetailsModal(): void {
    this.showDetailsModal.set(false);
    setTimeout(() => {
      this.selectedConvention.set(null);
      this.editingId.set(null);
      this.editForm.reset();
    }, 300);
  }

  startEdit(): void {
    const convention = this.selectedConvention();
    if (convention && convention.canModify) {
      this.editingId.set(convention.id);
      this.editForm.patchValue({
        dateSignature: convention.dateSignature
      });
    }
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editForm.reset();
  }

  onEditSubmit(): void {
    if (this.editForm.invalid) {
      this.errorMessage.set('Veuillez remplir tous les champs requis');
      return;
    }

    const convention = this.selectedConvention();
    if (!convention) return;

    this.isLoading.set(true);
    const formValue = this.editForm.value;

    this.intermutualiteService.updateConvention(convention.id, {
      dateSignature: formValue.dateSignature
    }).subscribe({
      next: (updated) => {
        this.successMessage.set('Convention modifiée avec succès');
        this.isLoading.set(false);
        this.closeDetailsModal();
        setTimeout(() => this.loadConventions(), 500);
      },
      error: (error: any) => {
        const errorMsg = error.error?.message || 'Erreur lors de la modification';
        this.errorMessage.set(errorMsg);
        this.isLoading.set(false);
      }
    });
  }

  toggleStatus(convention: ConventionIntermutuelle): void {
    if (!confirm(`Êtes-vous sûr de vouloir ${convention.statut === 'ACTIVE' ? 'désactiver' : 'activer'} cette convention?`)) {
      return;
    }

    this.isLoading.set(true);
    this.intermutualiteService.toggleConventionStatus(convention.id).subscribe({
      next: (updated) => {
        this.successMessage.set(`Convention ${updated.statut === 'ACTIVE' ? 'activée' : 'désactivée'}`);
        this.isLoading.set(false);
        this.closeDetailsModal();
        setTimeout(() => this.loadConventions(), 500);
      },
      error: (error: any) => {
        const errorMsg = error.error?.message || 'Erreur lors du changement de statut';
        this.errorMessage.set(errorMsg);
        this.isLoading.set(false);
      }
    });
  }

  getFormattedDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  }

  getStatusClass(statut: string): string {
    return statut === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  getStatusLabel(statut: string): string {
    return statut === 'ACTIVE' ? 'Actif' : 'Inactif';
  }

  getMutuelleName(id: string): string {
    const mutuelle = this.mutuelles().find(m => m.id === id);
    return mutuelle?.nom || '...';
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1);
      this.loadConventions();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(p => p + 1);
      this.loadConventions();
    }
  }

  clearMessages(): void {
    setTimeout(() => {
      this.successMessage.set(null);
      this.errorMessage.set(null);
    }, 5000);
  }

  onMutuelleCheckChange(mutuelleId: string, isChecked: boolean): void {
    const formControl = this.createForm.get('mutuelleIds');
    if (!formControl) return;

    let currentValues = (formControl.value || []) as string[];
    
    // S'assurer que c'est un array
    if (!Array.isArray(currentValues)) {
      currentValues = [];
    }

    // Créer une copie pour éviter les mutations directes
    let newValues = [...currentValues];

    if (isChecked) {
      // Ajouter si coché et pas déjà présent
      if (!newValues.includes(mutuelleId)) {
        newValues.push(mutuelleId);
      }
    } else {
      // Retirer si décoché
      newValues = newValues.filter(id => id !== mutuelleId);
    }

    // Mettre à jour le formControl avec les nouvelles valeurs
    formControl.setValue(newValues, { emitEvent: false });
  }

  getFilteredMutuelles(): Mutuelle[] {
    const search = this.searchMutuelles().toLowerCase();
    if (!search) {
      return this.mutuelles();
    }
    return this.mutuelles().filter(m => 
      m.nom.toLowerCase().includes(search)
    );
  }

  onSearchMutuelleChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchMutuelles.set(input.value);
  }
}
