import { Component, OnInit, AfterViewInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { AdherentAPIService, PersonneAChargeService } from '@mutuelle/core';
import { NotificationService } from 'ui-kit';
import { TypeServiceMutuelleAPIService, TypeServiceMutuelle } from '../../services/type-service-mutuelle.service';
import { ServiceMutuelleAPIService, ServiceMutuelle } from '../../services/service-mutuelle.service';
import { ActeMedicalService } from '../../services/acte-medical.service';
import {
  EligibiliteResponse,
  TypeActe,
  TYPE_ACTE_LABELS,
  CreateActeMedicalRequest,
  CreateLigneActeMedicalRequest,
  CentreSante,
  CentreOption,
  PartenaireCentre
} from '../../models/acte-medical.models';

@Component({
  selector: 'app-acte-medical-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './acte-medical-create.html'
})
export class ActeMedicalCreateComponent implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  private acteMedicalService = inject(ActeMedicalService);
  private adherentService = inject(AdherentAPIService);
  private personneAChargeService = inject(PersonneAChargeService);
  private typeServiceAPIService = inject(TypeServiceMutuelleAPIService);
  private serviceAPIService = inject(ServiceMutuelleAPIService);

  // Steps
  currentStep = signal<1 | 2>(1);
  
  // Paiement
  payeParBeneficiaire = signal(false);
  
  // Déterminer si c'est une intermutualité
  isIntermutualite = computed(() => {
    const uniqueId = this.eligibiliteForm?.get('centreSanteId')?.value;
    if (!uniqueId) return false;
    
    const centre = this.tousLesCentres().find(c => c.uniqueId === uniqueId);
    return !!(centre && centre.mutuelleId && centre.mutuelleId !== '');
  });
  
  // Types de services et services
  typesServices = signal<TypeServiceMutuelle[]>([]);
  services = signal<ServiceMutuelle[]>([]);
  servicesFiltres = signal<ServiceMutuelle[]>([]);
  searchService = signal('');
  showServiceDropdown = signal<number | null>(null); // Track which ligne has dropdown open

  // Centres de santé disponibles
  centresSante = signal<CentreSante[]>([]);
  centresPartenaires = signal<PartenaireCentre[]>([]);
  tousLesCentres = signal<CentreOption[]>([]);
  isLoadingCentres = signal(false);

  // Step 1: Vérification éligibilité
  eligibiliteForm!: FormGroup;
  isVerifying = signal(false);
  eligibilite = signal<EligibiliteResponse | null>(null);
  
  // Bénéficiaires
  adherents = signal<any[]>([]);
  personnesACharge = signal<any[]>([]);
  isLoadingBeneficiaires = signal(false);
  
  // Recherche et sélection bénéficiaire
  searchBeneficiaire = signal('');
  showBeneficiaireDropdown = signal(false);
  selectedBeneficiaire = signal<any | null>(null);

  // Step 2: Saisie des actes
  acteMedicalForm!: FormGroup;
  isSaving = signal(false);

  // Types d'acte disponibles
  typesActe = Object.values(TypeActe);
  getTypeActeLabel = (type: TypeActe) => TYPE_ACTE_LABELS[type];

  ngOnInit(): void {
    this.initEligibiliteForm();
    this.initActeMedicalForm();
    this.loadCentresSante();
    this.loadBeneficiaires();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  private initEligibiliteForm(): void {
    this.eligibiliteForm = this.fb.group({
      centreSanteId: ['', Validators.required],
      typeBeneficiaire: ['ADHERENT', Validators.required],
      beneficiaireId: ['', Validators.required],
      dateActe: [new Date().toISOString().split('T')[0], Validators.required]
    });

    // Réinitialiser le bénéficiaire quand le type change
    this.eligibiliteForm.get('typeBeneficiaire')?.valueChanges.subscribe(() => {
      this.eligibiliteForm.patchValue({ beneficiaireId: '' });
      this.selectedBeneficiaire.set(null);
      this.searchBeneficiaire.set('');
      this.showBeneficiaireDropdown.set(false);
    });
  }

  private initActeMedicalForm(): void {
    this.acteMedicalForm = this.fb.group({
      lignes: this.fb.array([])
    });

    // Ajouter une première ligne par défaut
    this.addLigne();
  }

  loadCentresSante(): void {
    this.isLoadingCentres.set(true);
    
    // Charger les centres propres et les centres partenaires en parallèle
    Promise.all([
      this.acteMedicalService.getCentresSanteAvecConventions().toPromise(),
      this.acteMedicalService.getCentresPartenairesAvecConventions().toPromise()
    ]).then(([ownCentres, partnerCentres]) => {
      
      // Stocker les listes originales
      this.centresSante.set(ownCentres || []);
      this.centresPartenaires.set(partnerCentres || []);
      
      // Combiner les listes avec metadata pour affichage
      const combined = this.acteMedicalService.getCommandesCentresCombines(ownCentres || [], partnerCentres || []);
      this.tousLesCentres.set(combined);
      
      this.isLoadingCentres.set(false);
      setTimeout(() => createIcons({ icons }), 100);
    }).catch((error: any) => {
      this.notificationService.error('Erreur lors du chargement des centres de santé');
      this.isLoadingCentres.set(false);
    });
  }

  loadBeneficiaires(): void {
    this.isLoadingBeneficiaires.set(true);
    
    // Charger les adhérents
    this.adherentService.getAdherents(0, 1000, 'nom,asc').subscribe({
      next: (response) => {
        this.adherents.set(response.content);
        this.isLoadingBeneficiaires.set(false);
      },
      error: (error: any) => {
        this.isLoadingBeneficiaires.set(false);
      }
    });

    // Charger les personnes Ã  charge
    this.personneAChargeService.getPersonnesACharge(0, 1000, 'nom,asc').subscribe({
      next: (response) => {
        this.personnesACharge.set(response.content);
      },
      error: (error: any) => {
      }
    });
  }
  loadTypesSoins(): void {
    this.typeServiceAPIService.getTypesServices(0, 1000, 'libelle,asc').subscribe({
      next: (response) => {
        const types = response.content;
        this.typesServices.set(types);
      },
      error: (error: any) => {
        this.notificationService.error('Erreur lors du chargement des types de services');
      }
    });
  }

  loadPrestations(): void {
    // Charger tous les services actifs avec pagination élevée
    this.serviceAPIService.getServices(0, 1000, 'libelle,asc', undefined, 'ACTIVE').subscribe({
      next: (response) => {
        const services = response.data || [];
        this.services.set(services);
        this.servicesFiltres.set(services);
      },
      error: (error: any) => {
        this.notificationService.error('Erreur lors du chargement des services');
      }
    });
  }
  getBeneficiaires(): any[] {
    const type = this.eligibiliteForm.get('typeBeneficiaire')?.value;
    return type === 'ADHERENT' ? this.adherents() : this.personnesACharge();
  }

  getFilteredBeneficiaires(): any[] {
    const search = this.searchBeneficiaire().toLowerCase();
    const beneficiaires = this.getBeneficiaires();
    
    if (!search) {
      return beneficiaires;
    }
    
    return beneficiaires.filter(b => 
      `${b.nom} ${b.prenom}`.toLowerCase().includes(search) ||
      (b.numeroAdherent || b.matricule || '').toLowerCase().includes(search)
    );
  }

  selectBeneficiaire(beneficiaire: any): void {
    this.selectedBeneficiaire.set(beneficiaire);
    this.eligibiliteForm.patchValue({ beneficiaireId: beneficiaire.id });
    this.showBeneficiaireDropdown.set(false);
    this.searchBeneficiaire.set('');
    setTimeout(() => createIcons({ icons }), 50);
  }

  clearBeneficiaire(): void {
    this.selectedBeneficiaire.set(null);
    this.eligibiliteForm.patchValue({ beneficiaireId: '' });
    this.searchBeneficiaire.set('');
  }

  toggleBeneficiaireDropdown(): void {
    this.showBeneficiaireDropdown.set(!this.showBeneficiaireDropdown());
    if (this.showBeneficiaireDropdown()) {
      setTimeout(() => {
        createIcons({ icons });
        const input = document.getElementById('search-beneficiaire');
        input?.focus();
      }, 100);
    }
  }

  // Filtrage des services par type de service
  filterServicesByType(typeServiceId: string | null, ligneIndex: number): void {
    if (!typeServiceId) {
      this.servicesFiltres.set(this.services());
      return;
    }
    
    const filtered = this.services().filter(s => s.typeServiceId === typeServiceId);
    this.servicesFiltres.set(filtered);
    
    // Réinitialiser le service sélectionné dans cette ligne
    const ligne = this.lignes.at(ligneIndex);
    ligne.patchValue({ 
      serviceId: '',
      description: ''
    });
  }

  // Recherche de services
  get filteredServices(): ServiceMutuelle[] {
    const search = this.searchService().toLowerCase();
    const services = this.servicesFiltres();
    
    if (!search) {
      return services;
    }
    
    return services.filter(s => 
      s.libelle.toLowerCase().includes(search) ||
      (s.code || '').toLowerCase().includes(search)
    );
  }

  selectService(service: ServiceMutuelle, ligneIndex: number): void {
    const ligne = this.lignes.at(ligneIndex);
    ligne.patchValue({ 
      serviceId: service.id,
      description: service.libelle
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

  // Gestion des lignes d'acte
  get lignes(): FormArray {
    return this.acteMedicalForm.get('lignes') as FormArray;
  }

  /**
   * Affiche le nom du centre avec sa mutuelle si c'est un centre partenaire
   */
  getDisplayName(centre: CentreOption): string {
    if (centre.mutuelleId) {
      return `${centre.nom} (${centre.mutuelle})`;
    }
    return `${centre.nom} - ${centre.code}`;
  }

  addLigne(): void {
    const ligneForm = this.fb.group({
      typeServiceId: ['', Validators.required],
      serviceId: ['', Validators.required],
      description: ['', Validators.required],
      montant: [0, [Validators.required, Validators.min(1)]]
    });

    // écouter les changements de type de service pour filtrer les services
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

  calculateLigneTotal(ligne: any): number {
    const control = ligne instanceof FormGroup ? ligne : ligne as FormGroup;
    const montant = Number(control.get('montant')?.value) || 0;
    return montant;
  }

  // Calculer les montants
  calculateMontantTotal(): number {
    return this.lignes.controls.reduce((total, control) => {
      const montant = Number(control.get('montant')?.value) || 0;
      return total + montant;
    }, 0);
  }

  calculateMontantPrisEnCharge(): number {
    const total = this.calculateMontantTotal();
    const taux = this.eligibilite()?.convention?.tauxCouverture || 0;
    return total * (taux / 100);
  }

  calculatePartBeneficiaire(): number {
    return this.calculateMontantTotal() - this.calculateMontantPrisEnCharge();
  }

  // Step 1: Vérifier l'éligibilité
  verifierEligibilite(): void {
    if (this.eligibiliteForm.invalid) {
      this.markFormGroupTouched(this.eligibiliteForm);
      this.notificationService.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.isVerifying.set(true);
    this.eligibilite.set(null);

    const uniqueId = this.eligibiliteForm.value.centreSanteId;
    
    // Récupérer le centre sélectionné pour vérifier si c'est un partenaire
    const centreSante = this.tousLesCentres().find(c => c.uniqueId === uniqueId);
    
    // Extraire l'ID réel du centre depuis l'objet
    const centreSanteId = centreSante?.id || '';
    
    const request: any = {
      identifiantBeneficiaire: this.eligibiliteForm.value.beneficiaireId,
      typeBeneficiaire: this.eligibiliteForm.value.typeBeneficiaire,
      dateActe: this.eligibiliteForm.value.dateActe
    };

    // Si c'est un centre partenaire, ajouter l'ID de la mutuelle prestataire
    if (centreSante && centreSante.mutuelleId && centreSante.mutuelleId !== '') {
      request.mutuellePrestaireId = centreSante.mutuelleId;
    } else {
    }

    this.acteMedicalService.verifierEligibilite(centreSanteId, request).subscribe({
      next: (response: any) => {
        // Remplir les services et types de services Ã  partir de la réponse
        if (response.typesServices) {
          this.typesServices.set(response.typesServices);
        }
        if (response.services) {
          this.services.set(response.services);
          this.servicesFiltres.set(response.services);
        }
        
        this.eligibilite.set(response);
        // Forcer la détection de changement
        setTimeout(() => createIcons({ icons }), 50);
        this.isVerifying.set(false);

        if (response.eligible) {
          this.notificationService.success('Bénéficiaire éligible ! Vous pouvez maintenant saisir les actes.');
          // Passer automatiquement Ã  l'étape suivante après 1 seconde
          setTimeout(() => {
            this.currentStep.set(2);
            setTimeout(() => createIcons({ icons }), 100);
          }, 1000);
        } else {
          this.notificationService.error(response.message || 'Bénéficiaire non éligible');
        }
      },
      error: (error: any) => {
        const errorMessage = error.error?.errors 
          ? Object.values(error.error.errors).join(', ') 
          : error.error?.message || 'Erreur lors de la vérification d\'éligibilité';
        this.notificationService.error(errorMessage);
        this.isVerifying.set(false);
      }
    });
  }

  // Step 2: Enregistrer l'acte médical
  saveActeMedical(): void {
    if (this.acteMedicalForm.invalid || !this.eligibilite()?.beneficiaire) {
      this.markFormGroupTouched(this.acteMedicalForm);
      this.notificationService.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (this.lignes.length === 0) {
      this.notificationService.error('Veuillez ajouter au moins une ligne d\'acte');
      return;
    }

    this.isSaving.set(true);

    const uniqueId = this.eligibiliteForm.value.centreSanteId;
    
    // Récupérer le centre sélectionné depuis son uniqueId
    const centreSante = this.tousLesCentres().find(c => c.uniqueId === uniqueId);
    const centreSanteId = centreSante?.id || '';
    
    const formValue = this.acteMedicalForm.value;

    const lignes: CreateLigneActeMedicalRequest[] = formValue.lignes.map((ligne: any) => {
      // Trouver les libellés Ã  partir des IDs
      const typeService = this.typesServices().find(t => t.id === ligne.typeServiceId);
      const service = this.services().find(s => s.id === ligne.serviceId);
      
      return {
        typeSoins: typeService?.libelle || '',
        serviceSoins: service?.libelle || '',
        montant: Number(ligne.montant),
        quantite: 1
      };
    });

    const request: CreateActeMedicalRequest = {
      dateActe: this.eligibiliteForm.value.dateActe,
      beneficiaireId: this.eligibiliteForm.value.beneficiaireId,
      typeBeneficiaire: this.eligibiliteForm.value.typeBeneficiaire,
      lignes,
      payeParBeneficiaire: this.payeParBeneficiaire()
    };
    
    // Si c'est un centre partenaire, ajouter l'ID de la mutuelle prestataire
    if (centreSante && centreSante.mutuelleId && centreSante.mutuelleId !== '') {
      request.mutuellePrestaireId = centreSante.mutuelleId;
    } else {
    }

    this.acteMedicalService.createActeMedical(centreSanteId, request).subscribe({
      next: (response: any) => {
        this.notificationService.success('Acte médical créé avec succès');
        // Si l'acte est payé par le bénéficiaire, rediriger vers la liste au lieu des détails
        if (this.payeParBeneficiaire()) {
          this.router.navigate(['/actes-medicaux']);
        } else {
          this.router.navigate(['/actes-medicaux', response.id]);
        }
      },
      error: (error: any) => {
        const errorMessage = error.error?.errors 
          ? Object.values(error.error.errors).join(', ') 
          : error.error?.message || 'Erreur lors de la création de l\'acte médical';
        this.notificationService.error(errorMessage);
        this.isSaving.set(false);
      }
    });
  }

  // Navigation
  goToStep(step: 1 | 2): void {
    if (step === 2 && !this.eligibilite()?.eligible) {
      this.notificationService.error('Veuillez d\'abord vérifier l\'éligibilité');
      return;
    }
    this.currentStep.set(step);
    setTimeout(() => createIcons({ icons }), 100);
  }

  cancel(): void {
    this.router.navigate(['/actes-medicaux']);
  }

  // Helpers
  private markFormGroupTouched(formGroup: FormGroup | FormArray): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      }
    });
  }

  isFieldInvalid(formGroup: FormGroup, fieldName: string): boolean {
    const field = formGroup.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(formGroup: FormGroup, fieldName: string): string {
    const field = formGroup.get(fieldName);

    if (field?.hasError('required')) {
      return 'Ce champ est requis';
    }

    if (field?.hasError('min')) {
      const min = field.errors?.['min'].min;
      return `La valeur minimum est ${min}`;
    }

    return '';
  }
}

