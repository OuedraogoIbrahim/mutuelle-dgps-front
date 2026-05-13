import { Component, inject, OnInit, AfterViewInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CotisationService, AdherentAPIService, PersonneAChargeService, AuthService, PackMutuelleService } from '@mutuelle/core';
import type { AdherentAPI, PersonneACharge, PackMutuelle } from '@mutuelle/core';
import { createIcons, icons } from 'lucide';
import { CotisationBatchService } from './cotisation-batch.service';
import { CotisationBatchRequest, CotisationBatchResponse } from './cotisation-batch.models';

interface SelectedBeneficiaire {
  id: string;
  type: 'adherent' | 'personne';
  nom: string;
  prenom: string;
  matricule?: string;
  adherentInfo?: string;
  systemeAdhesionNom: string;
  montantCotisation: number;
  montantInitial?: number; // Montant initial avant sélection du pack
  dateCotisation: string;
  periodeObservation: number;
  dateDebutSoins: string;
  packId?: string | null;
  prixPack?: number | null;
}

@Component({
  selector: 'app-cotisation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './cotisation-form.html'
})
export class CotisationForm implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cotisationService = inject(CotisationService);
  private adherentService = inject(AdherentAPIService);
  private personneService = inject(PersonneAChargeService);
  private authService = inject(AuthService);
  private cotisationBatchService = inject(CotisationBatchService);
  private packService = inject(PackMutuelleService);

  cotisationForm!: FormGroup;
  
  // Signals pour les données
  adherents = signal<AdherentAPI[]>([]);
  personnesACharge = signal<PersonneACharge[]>([]);
  packs = signal<PackMutuelle[]>([]);
  selectedPackId = signal<string | null>(null);
  isLoading = signal(false);
  isSaving = signal(false);
  errorMessage = signal<string | null>(null);
  
  // Signaux de recherche
  searchTermAdherent = signal('');
  searchTermPersonne = signal('');
  
  // Sélections multiples
  selectedBeneficiaires = signal<SelectedBeneficiaire[]>([]);
  batchResponse = signal<CotisationBatchResponse | null>(null);
  
  // Adhérent sélectionné (un seul à la fois)
  selectedAdherentId = signal<string | null>(null);
  
  // Type de bénéficiaire
  beneficiaireType = signal<'adherent' | 'personne'>('adherent');
  
  // Bénéficiaire sélectionné (pour afficher système et montant)
  selectedBeneficiaireInfo = signal<{
    systemeAdhesionNom: string;
    montantCotisation: number;
  } | null>(null);

  // Signal pour déclencher le recalcul de la date début de soins
  private dateFormTrigger = signal(0);
  
  // Méthodes de filtrage
  getFilteredAdherents(): AdherentAPI[] {
    const term = this.searchTermAdherent().toLowerCase();
    if (!term) return this.adherents();
    
    return this.adherents().filter(adherent => 
      adherent.nom?.toLowerCase().includes(term) ||
      adherent.prenom?.toLowerCase().includes(term)
    );
  }
  
  getFilteredPersonnes(): PersonneACharge[] {
    const term = this.searchTermPersonne().toLowerCase();
    const adherentId = this.selectedAdherentId();
    
    // Si pas d'adhérent sélectionné, retourner liste vide
    if (!adherentId) {
      return [];
    }
    
    // Filtrer par adhérent ET par terme de recherche
    let personnes = this.personnesACharge().filter(personne => 
      personne.adherentId === adherentId
    );
    
    if (!term) return personnes;
    
    return personnes.filter(personne => 
      personne.nom?.toLowerCase().includes(term) ||
      personne.prenom?.toLowerCase().includes(term)
    );
  }
  
  // Récupérer les personnes à charge d'un adhérent
  getPersonnesOfAdherent(adherentId: string): PersonneACharge[] {
    return this.personnesACharge().filter(personne => 
      personne.adherentId === adherentId
    );
  }
  
  // Vérifier si un bénéficiaire est sélectionné
  isBeneficiaireSelected(id: string, type: 'adherent' | 'personne'): boolean {
    return this.selectedBeneficiaires().some(b => b.id === id && b.type === type);
  }
  
  // Toggle un bénéficiaire (ajouter ou retirer de la sélection)
  toggleBeneficiaire(event: any, id: string, type: 'adherent' | 'personne'): void {
    const checked = event.target.checked;
    
    if (checked) {
      // ===== SÉLECTION D'UN ADHÉRENT =====
      if (type === 'adherent') {
        // L'adhérent sélectionné est différent ? On nettoie l'ancien
        if (this.selectedAdherentId() && this.selectedAdherentId() !== id) {
          // Décocher l'ancien adhérent et ses personnes à charge
          this.selectedBeneficiaires.set(
            this.selectedBeneficiaires().filter(b => b.type !== 'adherent' && b.type !== 'personne')
          );
        }
        
        // Mettre à jour l'adhérent sélectionné
        this.selectedAdherentId.set(id);
        
        // Réinitialiser la recherche des personnes
        this.searchTermPersonne.set('');
        
        // Ajouter l'adhérent à la sélection
        const today = new Date().toISOString().split('T')[0];
        const periode = 90; // Valeur par défaut
        
        const adherent = this.adherents().find(a => a.id === id);
        if (adherent) {
          const beneficiaire: SelectedBeneficiaire = {
            id: adherent.id,
            type: 'adherent',
            nom: adherent.nom,
            prenom: adherent.prenom,
            matricule: adherent.matricule,
            systemeAdhesionNom: adherent.systemeAdhesionNom || adherent.systemeAdhesionId || '—',
            montantCotisation: adherent.montantCotisation || 0,
            dateCotisation: today,
            periodeObservation: periode,
            dateDebutSoins: this.calculateDateDebutSoins(today, periode)
          };
          this.selectedBeneficiaires.update(list => [...list, beneficiaire]);
        }
      } 
      // ===== SÉLECTION D'UNE PERSONNE À CHARGE =====
      else if (type === 'personne') {
        const today = new Date().toISOString().split('T')[0];
        const periode = 90; // Valeur par défaut
        
        const personne = this.personnesACharge().find(p => p.id === id);
        if (personne) {
          // Récupérer les infos de l'adhérent parent pour le système et le montant
          const adherentParent = this.adherents().find(a => a.id === personne.adherentId);
          const beneficiaire: SelectedBeneficiaire = {
            id: personne.id,
            type: 'personne',
            nom: personne.nom,
            prenom: personne.prenom,
            adherentInfo: `${personne.adherentNom} ${personne.adherentPrenom}`,
            systemeAdhesionNom: adherentParent?.systemeAdhesionNom || adherentParent?.systemeAdhesionId || '—',
            montantCotisation: adherentParent?.montantCotisation || 0,
            dateCotisation: today,
            periodeObservation: periode,
            dateDebutSoins: this.calculateDateDebutSoins(today, periode)
          };
          this.selectedBeneficiaires.update(list => [...list, beneficiaire]);
        }
      }
    } else {
      // ===== DÉCOCHAGE =====
      if (type === 'adherent') {
        // Retirer l'adhérent ET TOUTES ses personnes à charge
        this.selectedBeneficiaires.update(list => 
          list.filter(b => !(b.id === id && b.type === 'adherent') && !(b.type === 'personne' && b.adherentInfo?.split(' ').slice(0, -1).join(' ') === this.adherents().find(a => a.id === id)?.nom))
        );
        
        // Réinitialiser l'adhérent sélectionné
        this.selectedAdherentId.set(null);
        this.searchTermPersonne.set('');
      } else {
        // Retirer une personne à charge
        this.selectedBeneficiaires.update(list => 
          list.filter(b => !(b.id === id && b.type === 'personne'))
        );
      }
    }
  }
  
  // Calculer la date de début de soins
  calculateDateDebutSoins(dateCotisation: string, periodeObservation: number): string {
    if (!dateCotisation || !periodeObservation) return '';
    
    try {
      const date = new Date(dateCotisation);
      date.setDate(date.getDate() + periodeObservation);
      return date.toISOString().split('T')[0];
    } catch {
      return '';
    }
  }
  
  // Mettre à jour un champ d'un bénéficiaire sélectionné
  updateBeneficiaireField(id: string, type: 'adherent' | 'personne', field: 'dateCotisation' | 'periodeObservation' | 'packId', value: any): void {
    this.selectedBeneficiaires.update(list => 
      list.map(b => {
        if (b.id === id && b.type === type) {
          const updated = { ...b, [field]: field === 'periodeObservation' ? Number(value) : value };
          
          // Recalculer dateDebutSoins
          updated.dateDebutSoins = this.calculateDateDebutSoins(updated.dateCotisation, updated.periodeObservation);
          
          // Si le champ modifié est packId, gérer le remplacement du montant
          if (field === 'packId') {
            if (value) {
              // Sélection d'un pack
              const selectedPack = this.packs().find(p => p.id === value);
              if (selectedPack) {
                // Sauvegarder le montant initial si ce n'est pas déjà fait
                if (!updated.montantInitial) {
                  updated.montantInitial = b.montantCotisation;
                }
                // Remplacer le montant par le prix du pack
                updated.montantCotisation = selectedPack.prix;
                updated.prixPack = selectedPack.prix;
              }
            } else {
              // Déselection du pack - restaurer le montant initial
              if (updated.montantInitial) {
                updated.montantCotisation = updated.montantInitial;
              }
              updated.prixPack = null;
            }
          }
          
          return updated;
        }
        return b;
      })
    );
  }
  
  // Sélection d'un adhérent
  selectAdherent(adherentId: string | number): void {
    this.cotisationForm.patchValue({ adherentId: Number(adherentId) });
    this.updateBeneficiaireInfo();
  }
  
  // Sélection d'une personne à charge
  selectPersonne(personneId: string | number): void {
    this.cotisationForm.patchValue({ personneAChargeId: Number(personneId) });
    this.updateBeneficiaireInfo();
  }

  ngOnInit(): void {
    this.initForm();
    this.loadAdherents();
    this.loadPersonnesACharge();
    this.loadPacks();
    
    // Vérifier si un bénéficiaire est passé en paramètre
    this.route.queryParams.subscribe(params => {
      if (params['beneficiaireId'] && params['type']) {
        this.preselectBeneficiaire(params['beneficiaireId'], params['type']);
      }
    });
    
    // Écouter les changements pour recalculer la date début de soins
    this.cotisationForm.get('dateCotisation')?.valueChanges.subscribe(() => {
      this.dateFormTrigger.update(v => v + 1);
    });
    this.cotisationForm.get('periodeObservation')?.valueChanges.subscribe(() => {
      this.dateFormTrigger.update(v => v + 1);
    });
  }

  // Computed pour calculer la date début de soins
  dateDebutSoins = computed(() => {
    // Force le recalcul quand le trigger change
    this.dateFormTrigger();
    
    const dateCotisation = this.cotisationForm?.get('dateCotisation')?.value;
    const periodeObservation = this.cotisationForm?.get('periodeObservation')?.value;
    
    if (!dateCotisation || !periodeObservation) {
      return '';
    }
    
    const date = new Date(dateCotisation);
    date.setDate(date.getDate() + parseInt(periodeObservation));
    return date.toISOString().split('T')[0];
  });

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  private initForm(): void {
    const currentUser = this.authService.getCurrentUser();
    const dureeObservation = currentUser?.mutuelleDureeObservationMois || 0;
    
    this.cotisationForm = this.fb.group({
      adherentId: [''],
      personneAChargeId: [''],
      dateCotisation: ['', Validators.required],
      periodeObservation: [dureeObservation, [Validators.required, Validators.min(0)]],
      // Champs paiement (optionnels) - commentés
      // montantPaye: [''],
      // datePaiement: [''],
      // methodePaiement: ['']
    });

    // Écouter les changements de bénéficiaire
    this.cotisationForm.get('adherentId')?.valueChanges.subscribe(() => {
      this.updateBeneficiaireInfo();
    });
    
    this.cotisationForm.get('personneAChargeId')?.valueChanges.subscribe(() => {
      this.updateBeneficiaireInfo();
    });
  }

  private loadAdherents(): void {
    this.isLoading.set(true);
    this.adherentService.getAdherents(0, 1000, 'nom,asc').subscribe({
      next: (response: any) => {
        if (response.content?.length > 0) {
        }
        this.adherents.set(response.content);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        this.errorMessage.set('Impossible de charger les adhérents');
        this.isLoading.set(false);
      }
    });
  }

  private loadPersonnesACharge(): void {
    this.personneService.getPersonnesACharge(0, 1000, 'nom,asc').subscribe({
      next: (response: any) => {
        this.personnesACharge.set(response.content);
      },
      error: (error: any) => {
      }
    });
  }

  private loadPacks(): void {
    this.packService.getPacks(0, 1000, 'libelle', 'ASC', 'ACTIVE').subscribe({
      next: (response: any) => {
        this.packs.set(response.content);
      },
      error: (error: any) => {
      }
    });
  }

  onBeneficiaireTypeChange(type: 'adherent' | 'personne'): void {
    this.beneficiaireType.set(type);
    
    // Réinitialiser les champs de bénéficiaire
    this.cotisationForm.patchValue({
      adherentId: '',
      personneAChargeId: ''
    });
    
    this.selectedBeneficiaireInfo.set(null);
  }

  private updateBeneficiaireInfo(): void {
    const adherentId = this.cotisationForm.get('adherentId')?.value;
    const personneId = this.cotisationForm.get('personneAChargeId')?.value;
    const currentUser = this.authService.getCurrentUser();
    const montantCotisation = currentUser?.mutuelleMontantCotisation || 0;


    if (adherentId) {
      const adherent = this.adherents().find(a => a.id === adherentId);
      if (adherent) {
        const info = {
          systemeAdhesionNom: adherent.systemeAdhesionNom || adherent.systemeAdhesionId,
          montantCotisation: montantCotisation
        };
        this.selectedBeneficiaireInfo.set(info);
      }
    } else if (personneId) {
      // Pour les personnes à charge, on récupère les infos depuis l'adhérent référent
      const personne = this.personnesACharge().find(p => p.id === personneId);
      if (personne) {
        const adherentReferent = this.adherents().find(a => a.id === personne.adherentId);
        if (adherentReferent) {
          const info = {
            systemeAdhesionNom: adherentReferent.systemeAdhesionNom || adherentReferent.systemeAdhesionId,
            montantCotisation: montantCotisation
          };
          this.selectedBeneficiaireInfo.set(info);
        } else {
          this.selectedBeneficiaireInfo.set(null);
        }
      }
    } else {
      this.selectedBeneficiaireInfo.set(null);
    }
  }

  preselectBeneficiaire(beneficiaireId: string, type: 'adherent' | 'personne'): void {
    const tryPreselect = () => {
      if (type === 'adherent') {
        if (this.adherents().length > 0) {
          // Créer un événement simulé pour cocher la checkbox
          const event = { target: { checked: true } };
          this.toggleBeneficiaire(event, beneficiaireId, 'adherent');
        } else {
          setTimeout(tryPreselect, 200);
        }
      } else if (type === 'personne') {
        if (this.personnesACharge().length > 0) {
          // Créer un événement simulé pour cocher la checkbox
          const event = { target: { checked: true } };
          this.toggleBeneficiaire(event, beneficiaireId, 'personne');
        } else {
          setTimeout(tryPreselect, 200);
        }
      }
    };
    
    setTimeout(tryPreselect, 300);
  }

  onSubmit(): void {
    // Réinitialiser le message d'erreur et la réponse précédente
    this.errorMessage.set(null);
    this.batchResponse.set(null);
    
    // Validation : au moins un bénéficiaire sélectionné
    if (this.selectedBeneficiaires().length === 0) {
      this.errorMessage.set('Veuillez sélectionner au moins un bénéficiaire');
      return;
    }

    // Construire le payload batch
    const batchRequest: CotisationBatchRequest = {
      cotisations: this.selectedBeneficiaires().map(b => {
        const cotisation: any = {
          adherentId: b.type === 'adherent' ? b.id : null,
          personneAChargeId: b.type === 'personne' ? b.id : null,
          dateCotisation: b.dateCotisation,
          periodeObservation: b.periodeObservation
        };
        
        // Ajouter packId si un pack est sélectionné pour ce bénéficiaire
        if (b.packId) {
          cotisation.packId = b.packId;
        }
        
        return cotisation;
      })
    };

    this.isSaving.set(true);

    this.cotisationBatchService.enregistrerCotisationsBatch(batchRequest).subscribe({
      next: (response: CotisationBatchResponse) => {
        this.isSaving.set(false);
        this.batchResponse.set(response);
        
        // Recharger les icônes après affichage des résultats
        setTimeout(() => createIcons({ icons }), 100);
        
        // Si tout s'est bien passé, on peut rediriger après un délai
        if (response.success && response.data.length > 0 && response.erreurs.length === 0) {
          setTimeout(() => {
            this.router.navigate(['/cotisations']);
          }, 2000);
        }
      },
      error: (error: any) => {
        this.isSaving.set(false);
        
        if (error.error?.message) {
          this.errorMessage.set(error.error.message);
        } else {
          this.errorMessage.set('Une erreur est survenue lors de la création des cotisations');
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
    const field = this.cotisationForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.cotisationForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'Ce champ est requis';
      if (field.errors['min']) return `La valeur minimale est ${field.errors['min'].min}`;
      if (field.errors['max']) return `La valeur maximale est ${field.errors['max'].max}`;
      if (field.errors['maxlength']) return `Maximum ${field.errors['maxlength'].requiredLength} caractères`;
    }
    return '';
  }

  cancel(): void {
    this.router.navigate(['/cotisations']);
  }
}
