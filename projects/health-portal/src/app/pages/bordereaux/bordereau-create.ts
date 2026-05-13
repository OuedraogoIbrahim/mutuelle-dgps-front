import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { BordereauService } from '../../services/bordereau.service';
import { Mutuelle, CreateBordereauRequest, CreateBordereauMultipleResponse, Bordereau } from '../../models/bordereau.models';

@Component({
  selector: 'app-bordereau-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './bordereau-create.html'
})
export class BordereauCreate implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private bordereauService = inject(BordereauService);

  bordereauForm!: FormGroup;
  isSaving = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  
  mutuelles = signal<Mutuelle[]>([]);
  
  // RÃ©sultats de la gÃ©nÃ©ration
  bordereauxCrees = signal<any[]>([]);
  mutuellesIgnorees = signal<any[]>([]);
  statistiques = signal<any>(null);
  showResults = signal(false);

  ngOnInit(): void {
    this.initForm();
    this.loadMutuelles();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  initForm(): void {
    // Date par dÃ©faut : 1er jour du mois en cours au dernier jour du mois en cours
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    this.bordereauForm = this.fb.group({
      mutuelleId: [''],
      dateDebut: [firstDay.toISOString().split('T')[0], Validators.required],
      dateFin: [lastDay.toISOString().split('T')[0], Validators.required]
    });
  }

  loadMutuelles(): void {
    this.bordereauService.getMutuelles().subscribe({
      next: (response) => {
        this.mutuelles.set(response.content);
      },
      error: (error) => {
        this.errorMessage.set('Erreur lors du chargement des mutuelles');
      }
    });
  }

  onSubmit(): void {
    if (this.bordereauForm.invalid) {
      this.markFormGroupTouched(this.bordereauForm);
      this.errorMessage.set('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Validation : dateFin doit Ãªtre aprÃ¨s dateDebut
    const dateDebut = new Date(this.bordereauForm.value.dateDebut);
    const dateFin = new Date(this.bordereauForm.value.dateFin);
    
    if (dateFin <= dateDebut) {
      this.errorMessage.set('La date de fin doit Ãªtre postÃ©rieure Ã  la date de dÃ©but');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.showResults.set(false);

    const request: CreateBordereauRequest = {
      mutuelleId: this.bordereauForm.value.mutuelleId || null,
      dateDebut: this.bordereauForm.value.dateDebut,
      dateFin: this.bordereauForm.value.dateFin
    };

    this.bordereauService.createBordereau(request).subscribe({
      next: (response) => {
        this.isSaving.set(false);
        
        // VÃ©rifier si c'est une rÃ©ponse multiple en testant la prÃ©sence de la propriÃ©tÃ© 'data'
        if (this.isMultipleResponse(response)) {
          // RÃ©ponse multiple (plusieurs bordereaux)
          this.bordereauxCrees.set(response.data);
          this.mutuellesIgnorees.set(response.mutuelles_ignorees || []);
          this.statistiques.set(response.statistiques || null);
          this.successMessage.set(response.message);
          this.showResults.set(true);
        } else {
          // RÃ©ponse simple (un seul bordereau) - Navigation vers le bordereau crÃ©Ã©
          this.router.navigate(['/bordereaux', response.id]);
        }
      },
      error: (error) => {
        this.isSaving.set(false);
        
        if (error.error?.message) {
          this.errorMessage.set(error.error.message);
        } else {
          this.errorMessage.set('Une erreur est survenue lors de la gÃ©nÃ©ration du bordereau');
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
    const field = this.bordereauForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  // Type guard pour vÃ©rifier si la rÃ©ponse est multiple
  private isMultipleResponse(response: any): response is CreateBordereauMultipleResponse {
    return 'data' in response && Array.isArray(response.data);
  }

  navigateToBordereau(bordereauId: string): void {
    this.router.navigate(['/bordereaux', bordereauId]);
  }

  resetForm(): void {
    this.showResults.set(false);
    this.bordereauxCrees.set([]);
    this.mutuellesIgnorees.set([]);
    this.statistiques.set(null);
    this.successMessage.set(null);
    this.initForm();
  }
}

