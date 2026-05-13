import { Component, OnInit, AfterViewInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { AuthService } from '../../services/auth.service';
import { 
  EligibiliteResponse, 
  TypeSoins, 
  TYPE_SOINS_LABELS,
  CreateActeMedicalRequest,
  CreateLigneActeMedicalRequest
} from '../../models/acte-medical.models';

@Component({
  selector: 'app-acte-medical-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './acte-medical-create.html'
})
export class ActeMedicalCreate implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private acteMedicalService = inject(ActeMedicalService);
  private authService = inject(AuthService);

  // Steps
  currentStep = signal<1 | 2>(1);

  // Step 1: VÃ©rification Ã©ligibilitÃ©
  eligibiliteForm!: FormGroup;
  isVerifying = signal(false);
  eligibilite = signal<EligibiliteResponse | null>(null);
  eligibiliteError = signal<string | null>(null);

  // Step 2: Saisie des soins
  acteMedicalForm!: FormGroup;
  isSaving = signal(false);
  saveError = signal<string | null>(null);

  // DonnÃ©es de l'API (depuis la rÃ©ponse d'Ã©ligibilitÃ©)
  typesServices = signal<any[]>([]);
  services = signal<any[]>([]);
  servicesFiltres = signal<any[]>([]);
  searchService = signal('');
  showServiceDropdown = signal<number | null>(null);

  // Types de soins disponibles (dÃ©prÃ©ciÃ©, gardÃ© pour compatibilitÃ©)
  typesSoins = Object.values(TypeSoins);
  getTypeSoinsLabel = (type: TypeSoins) => TYPE_SOINS_LABELS[type];

  // Paiement par bÃ©nÃ©ficiaire
  payeParBeneficiaire = signal(false);

  // DÃ©tection de l'intermutualitÃ©
  isIntermutualite = computed(() => !!(this.eligibilite()?.mutuelleViaInterMutuelle?.id));

  ngOnInit(): void {
    this.initEligibiliteForm();
    this.initActeMedicalForm();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  private initEligibiliteForm(): void {
    this.eligibiliteForm = this.fb.group({
      identifiantBeneficiaire: ['', Validators.required]
    });
  }

  private initActeMedicalForm(): void {
    this.acteMedicalForm = this.fb.group({
      dateActe: [new Date().toISOString().split('T')[0], Validators.required],
      lignes: this.fb.array([])
    });

    // Ajouter une premiÃ¨re ligne par dÃ©faut
    this.addLigne();
  }

  // Gestion des lignes de soins
  get lignes(): FormArray {
    return this.acteMedicalForm.get('lignes') as FormArray;
  }

  addLigne(): void {
    const ligneForm = this.fb.group({
      typeServiceId: ['', Validators.required],
      serviceId: ['', Validators.required],
      serviceSoins: ['', Validators.required],
      montant: [0, [Validators.required, Validators.min(0)]]
    });

    // Ã‰couter les changements de type de service pour filtrer les services
    ligneForm.get('typeServiceId')?.valueChanges.subscribe((typeServiceId) => {
      const index = this.lignes.controls.indexOf(ligneForm);
      this.filterServicesByType(typeServiceId, index);
    });

    this.lignes.push(ligneForm);
    setTimeout(() => createIcons({ icons }), 50);
  }

  removeLigne(index: number): void {
    if (this.lignes.length > 1) {
      this.lignes.removeAt(index);
    }
  }

  // Calculer le montant total
  calculateTotal(): number {
    return this.lignes.controls.reduce((total, control) => {
      return total + (Number(control.get('montant')?.value) || 0);
    }, 0);
  }

  calculatePartMutuelle(): number {
    const total = this.calculateTotal();
    const tauxCouverture = this.eligibilite()?.convention?.tauxCouverture || 0;
    return total * (tauxCouverture / 100);
  }

  calculatePartBeneficiaire(): number {
    return this.calculateTotal() - this.calculatePartMutuelle();
  }

  // Step 1: VÃ©rifier l'Ã©ligibilitÃ©
  verifierEligibilite(): void {
    if (this.eligibiliteForm.invalid) {
      return;
    }

    this.isVerifying.set(true);
    this.eligibiliteError.set(null);
    this.eligibilite.set(null);

    const request = {
      identifiantBeneficiaire: this.eligibiliteForm.value.identifiantBeneficiaire
    };

    this.acteMedicalService.verifierEligibilite(request).subscribe({
      next: (response) => {
        
        this.eligibilite.set(response);
        
        // Stocker les typesServices et services de l'API
        if (response.typesServices) {
          this.typesServices.set(response.typesServices);
        }
        if (response.services) {
          this.services.set(response.services);
          this.servicesFiltres.set(response.services);
        }
        
        this.isVerifying.set(false);

        if (response.eligible) {
          // Passer automatiquement Ã  l'Ã©tape suivante aprÃ¨s 1.5 secondes
          setTimeout(() => {
            this.currentStep.set(2);
            setTimeout(() => createIcons({ icons }), 100);
          }, 1500);
        }
      },
      error: (error) => {
        this.eligibiliteError.set(error.error?.message || 'Erreur lors de la vÃ©rification de l\'Ã©ligibilitÃ©');
        this.isVerifying.set(false);
      }
    });
  }

  // Step 2: Enregistrer l'acte mÃ©dical
  saveActeMedical(): void {
    if (this.acteMedicalForm.invalid || !this.eligibilite()?.beneficiaire) {
      this.markFormGroupTouched(this.acteMedicalForm);
      this.saveError.set('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.isSaving.set(true);
    this.saveError.set(null);

    const formValue = this.acteMedicalForm.value;
    const request: CreateActeMedicalRequest = {
      dateActe: formValue.dateActe,
      beneficiaireId: this.eligibilite()!.beneficiaire!.id,
      lignes: formValue.lignes.map((ligne: any) => {
        // Trouver les libellÃ©s Ã  partir des IDs
        const typeService = this.typesServices().find(t => t.id === ligne.typeServiceId);
        const service = this.services().find(s => s.id === ligne.serviceId);
        
        return {
          typeSoins: typeService?.libelle || '',
          serviceSoins: service?.libelle || ligne.serviceSoins || '',
          montant: Number(ligne.montant)
        };
      }),
      payeParBeneficiaire: this.payeParBeneficiaire(),
      ...(this.eligibilite()?.mutuelleViaInterMutuelle?.id && {
        mutuelleViaInterMutuelleId: this.eligibilite()!.mutuelleViaInterMutuelle!.id
      })
    };

    this.acteMedicalService.createActeMedical(request).subscribe({
      next: (response) => {
        this.isSaving.set(false);
        // Si l'acte est payÃ© par le bÃ©nÃ©ficiaire ou si c'est intermutuelle, rediriger vers la liste au lieu du dÃ©tail
        if (this.payeParBeneficiaire() || this.eligibilite()?.mutuelleViaInterMutuelle?.id) {
          this.router.navigate(['/actes-medicaux']);
        } else {
          this.router.navigate(['/actes-medicaux', response.id]);
        }
      },
      error: (error) => {
        this.saveError.set(error.error?.message || 'Erreur lors de l\'enregistrement de l\'acte mÃ©dical');
        this.isSaving.set(false);
      }
    });
  }

  // Filtrage des services par type de service
  filterServicesByType(typeServiceId: string | null, ligneIndex: number): void {
    if (!typeServiceId) {
      this.servicesFiltres.set(this.services());
      return;
    }
    
    const filtered = this.services().filter(s => s.typeServiceId === typeServiceId);
    this.servicesFiltres.set(filtered);
    
    // RÃ©initialiser le service sÃ©lectionnÃ© dans cette ligne
    const ligne = this.lignes.at(ligneIndex);
    ligne.patchValue({ 
      serviceId: '',
      serviceSoins: ''
    });
  }

  // Recherche de services
  get filteredServices(): any[] {
    const search = this.searchService().toLowerCase();
    const services = this.servicesFiltres();
    
    if (!search) {
      return services;
    }
    
    return services.filter(s => 
      s.libelle.toLowerCase().includes(search) ||
      s.code?.toLowerCase().includes(search)
    );
  }

  selectService(service: any, ligneIndex: number): void {
    const ligne = this.lignes.at(ligneIndex);
    ligne.patchValue({ 
      serviceId: service.id,
      serviceSoins: service.libelle
    });
    this.showServiceDropdown.set(null);
    this.searchService.set('');
    setTimeout(() => createIcons({ icons }), 50);
  }

  toggleServiceDropdown(ligneIndex: number): void {
    if (this.showServiceDropdown() === ligneIndex) {
      this.showServiceDropdown.set(null);
    } else {
      this.showServiceDropdown.set(ligneIndex);
      setTimeout(() => {
        createIcons({ icons });
        const input = document.getElementById(`search-service-${ligneIndex}`);
        input?.focus();
      }, 100);
    }
  }

  // Navigation entre les steps
  goToStep(step: 1 | 2): void {
    if (step === 1) {
      this.currentStep.set(1);
      this.eligibilite.set(null);
      this.eligibiliteForm.reset();
    } else if (step === 2 && this.eligibilite()?.eligible) {
      this.currentStep.set(2);
    }
    setTimeout(() => createIcons({ icons }), 100);
  }

  // Utilitaires
  private markFormGroupTouched(formGroup: FormGroup | FormArray): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      }
    });
  }

  isFieldInvalid(fieldName: string, index?: number): boolean {
    if (index !== undefined) {
      const control = this.lignes.at(index).get(fieldName);
      return !!(control?.invalid && control?.touched);
    }
    const control = this.acteMedicalForm.get(fieldName);
    return !!(control?.invalid && control?.touched);
  }
}

