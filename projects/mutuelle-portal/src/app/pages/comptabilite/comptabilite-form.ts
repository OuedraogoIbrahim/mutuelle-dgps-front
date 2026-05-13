import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ComptabiliteService } from './comptabilite.service';
import { NatureOperationResponse, OperationRequest } from './comptabilite.models';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-comptabilite-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './comptabilite-form.html'
})
export class ComptabiliteForm implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private comptabiliteService = inject(ComptabiliteService);

  operationForm!: FormGroup;
  
  // Signaux
  natures = signal<NatureOperationResponse[]>([]);
  isLoading = signal(false);
  isSaving = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  // Filtrage natures
  searchNature = signal('');

  // Montant calculé
  montantOperation = signal(0);

  ngOnInit(): void {
    this.initForm();
    this.loadNatures();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  private initForm(): void {
    this.operationForm = this.fb.group({
      dateOperation: [new Date().toISOString().split('T')[0], Validators.required],
      libelle: ['', [Validators.required, Validators.maxLength(255)]],
      natureId: ['', Validators.required],
      montant: ['', [Validators.required, Validators.min(0.01)]],
      referenceExterne: ['', Validators.maxLength(100)],
      description: ['']
    });
  }

  private loadNatures(): void {
    this.isLoading.set(true);
    this.comptabiliteService.getNatures().subscribe({
      next: (response: NatureOperationResponse[]) => {
        this.natures.set(response);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        this.errorMessage.set('Impossible de charger les natures d\'opération');
        this.isLoading.set(false);
      }
    });
  }

  getFilteredNatures(): NatureOperationResponse[] {
    const term = this.searchNature().toLowerCase();
    if (!term) return this.natures();
    
    return this.natures().filter(nature =>
      nature.intitule.toLowerCase().includes(term) ||
      nature.code.toLowerCase().includes(term)
    );
  }

  getNatureLabel(natureId: number | string): string {
    const nature = this.natures().find(n => n.id === (typeof natureId === 'string' ? parseInt(natureId) : natureId));
    return nature ? `${nature.intitule} (${nature.sens})` : '';
  }

  updateMontant(): void {
    const montant = this.operationForm.get('montant')?.value;
    this.montantOperation.set(montant ? parseFloat(montant) : 0);
  }

  getFormattedAmount(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  onSubmit(): void {
    if (!this.operationForm.valid) {
      this.markFormGroupTouched(this.operationForm);
      this.errorMessage.set('Veuillez remplir tous les champs requis correctement');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const formValue = this.operationForm.value;
    const request: OperationRequest = {
      dateOperation: formValue.dateOperation,
      libelle: formValue.libelle,
      natureId: parseInt(formValue.natureId),
      montant: parseFloat(formValue.montant),
      referenceExterne: formValue.referenceExterne || undefined,
      description: formValue.description || undefined
    };

    this.comptabiliteService.createOperation(request).subscribe({
      next: (response) => {
        this.isSaving.set(false);
        this.successMessage.set('Opération créée avec succès !');
        
        setTimeout(() => {
          this.router.navigate(['/comptabilite']);
        }, 2000);
      },
      error: (error: any) => {
        this.isSaving.set(false);
        
        if (error.error?.message) {
          this.errorMessage.set(error.error.message);
        } else if (error.status === 400) {
          this.errorMessage.set('Données invalides. Veuillez vérifier votre saisie.');
        } else {
          this.errorMessage.set('Une erreur est survenue lors de la création de l\'opération');
        }
      }
    });
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.operationForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.operationForm.get(fieldName);
    if (!field?.errors) return '';

    if (field.errors['required']) return 'Ce champ est requis';
    if (field.errors['min']) return 'Le montant doit être supérieur à 0';
    if (field.errors['maxlength']) return `Longueur maximale: ${field.errors['maxlength'].requiredLength}`;

    return 'Erreur de validation';
  }

  resetForm(): void {
    this.operationForm.reset({
      dateOperation: new Date().toISOString().split('T')[0]
    });
    this.montantOperation.set(0);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }
}
