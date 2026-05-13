import { Component, OnInit, AfterViewInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ParrainAPIService, AuthService, CotisationService, PackMutuelleService } from '@mutuelle/core';
import type { Parrain, Filleul, UserDto, PackMutuelle } from '@mutuelle/core';
import { CotisationParrainBatchService } from './cotisation-parrain-batch.service';
import { CotisationParrainBatchRequest, CotisationParrainBatchResponse } from './cotisation-parrain-batch.models';

interface SelectedBeneficiaireParrain {
  id: string;
  type: 'ADHERENT' | 'PERSONNE_A_CHARGE';
  nom: string;
  prenom: string;
  parrainNom?: string;
  systemeAdhesionNom: string;
  dateCotisation: string;
  periodeObservation: number;
  dateDebutSoins: string;
  montantPaye: number;
  montantInitial?: number; // Montant initial avant sélection du pack
  packId?: string | null;
  prixPack?: number | null;
}

@Component({
    selector: 'app-cotisation-parrain-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './cotisation-parrain-form.html'
})
export class CotisationParrainForm implements OnInit, AfterViewInit {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private parrainService = inject(ParrainAPIService);
    private authService = inject(AuthService);
    private cotisationService = inject(CotisationService);
    private cotisationParrainBatchService = inject(CotisationParrainBatchService);
    private packService = inject(PackMutuelleService);

    cotisationForm!: FormGroup;
    isSaving = signal(false);
    errorMessage = signal<string | null>(null);
    
    // Données
    parrains = signal<Parrain[]>([]);
    allFilleuls = signal<Filleul[]>([]);
    packs = signal<PackMutuelle[]>([]);
    
    // Signaux de recherche
    searchTermParrain = signal('');
    searchTermBeneficiaire = signal('');
    
    // Sélection parrain unique
    selectedParrainId = signal<string>('');
    selectedParrainInfo = signal<{ systemeAdhesionNom: string; montantCotisation: number } | null>(null);
    
    // Sélections multiples bénéficiaires
    selectedBeneficiaires = signal<SelectedBeneficiaireParrain[]>([]);
    batchResponse = signal<CotisationParrainBatchResponse | null>(null);
    
    // Computed pour total montant
    totalMontantPaye = computed(() => {
        return this.selectedBeneficiaires().reduce((sum, b) => sum + b.montantPaye, 0);
    });
    
    // Trigger pour recalcul réactif
    dateFormTrigger = signal(0);
    
    // Méthode pour conversion en string (pour template)
    toStringId(id: string | number): string {
        return String(id);
    }
    
    // Méthodes de filtrage
    getFilteredParrains(): Parrain[] {
        const term = this.searchTermParrain().toLowerCase();
        if (!term) return this.parrains();
        
        return this.parrains().filter(parrain => 
            parrain.nom?.toLowerCase().includes(term)
        );
    }
    
    getFilteredBeneficiairesWithSearch(): Filleul[] {
        const term = this.searchTermBeneficiaire().toLowerCase();
        const beneficiaires = this.filteredBeneficiaires();
        
        if (!term) return beneficiaires;
        
        return beneficiaires.filter(filleul => 
            filleul.nom?.toLowerCase().includes(term) ||
            filleul.prenom?.toLowerCase().includes(term)
        );
    }
    
    // Sélection d'un parrain
    selectParrain(parrainId: string | number): void {
        const parrainIdStr = String(parrainId);
        this.selectedParrainId.set(parrainIdStr);
        this.cotisationForm.patchValue({ parrainId: parrainIdStr });
        
        // Vider les sélections de bénéficiaires quand on change de parrain
        this.selectedBeneficiaires.set([]);
        
        // Mettre à jour les infos du parrain
        const parrain = this.parrains().find(p => String(p.id) === parrainIdStr);
        if (parrain) {
            const currentUser = this.authService.getCurrentUser();
            this.selectedParrainInfo.set({
                systemeAdhesionNom: parrain.nom,
                montantCotisation: currentUser?.mutuelleMontantCotisation || 0
            });
        }
    }
    
    // Vérifier si un bénéficiaire est sélectionné
    isBeneficiaireSelected(beneficiaireId: string): boolean {
        return this.selectedBeneficiaires().some(b => b.id === beneficiaireId);
    }
    
    // Toggle un bénéficiaire
    toggleBeneficiaire(event: any, beneficiaireId: string): void {
        const checked = event.target.checked;
        
        if (checked) {
            const today = new Date().toISOString().split('T')[0];
            const periode = 90;
            const currentUser = this.authService.getCurrentUser();
            const montantCotisation = currentUser?.mutuelleMontantCotisation || 0;
            
            const filleul = this.allFilleuls().find(f => String(f.id) === String(beneficiaireId));
            if (filleul) {
                const beneficiaire: SelectedBeneficiaireParrain = {
                    id: filleul.id,
                    type: filleul.type || 'ADHERENT',
                    nom: filleul.nom,
                    prenom: filleul.prenom || '',
                    parrainNom: this.selectedParrainInfo()?.systemeAdhesionNom,
                    systemeAdhesionNom: filleul.systemeAdhesionNom || '—',
                    dateCotisation: today,
                    periodeObservation: periode,
                    dateDebutSoins: this.calculateDateDebutSoins(today, periode),
                    montantPaye: montantCotisation
                };
                this.selectedBeneficiaires.update(list => [...list, beneficiaire]);
            }
        } else {
            this.selectedBeneficiaires.update(list => list.filter(b => b.id !== beneficiaireId));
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
    
    // Mettre à jour un champ d'un bénéficiaire
    updateBeneficiaireField(id: string, field: 'dateCotisation' | 'periodeObservation' | 'montantPaye' | 'packId', value: any): void {
        this.selectedBeneficiaires.update(list =>
            list.map(b => {
                if (b.id === id) {
                    const updated = { 
                        ...b, 
                        [field]: field === 'periodeObservation' || field === 'montantPaye' ? Number(value) : value 
                    };
                    if (field === 'dateCotisation' || field === 'periodeObservation') {
                        updated.dateDebutSoins = this.calculateDateDebutSoins(updated.dateCotisation, updated.periodeObservation);
                    }

                    // Si le champ modifié est packId, gérer le remplacement du montant
                    if (field === 'packId') {
                        if (value) {
                            // Sélection d'un pack
                            const selectedPack = this.packs().find(p => p.id === value);
                            if (selectedPack) {
                                // Sauvegarder le montant initial si ce n'est pas déjà fait
                                if (!updated.montantInitial) {
                                    updated.montantInitial = b.montantPaye;
                                }
                                // Remplacer le montant par le prix du pack
                                updated.montantPaye = selectedPack.prix;
                                updated.prixPack = selectedPack.prix;
                            }
                        } else {
                            // Désélection du pack - restaurer le montant initial
                            if (updated.montantInitial) {
                                updated.montantPaye = updated.montantInitial;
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
    
    // Sélection d'un bénéficiaire (ancienne méthode conservée pour compatibilité)
    selectBeneficiaire(beneficiaireId: string | number): void {
        this.cotisationForm.patchValue({ beneficiaireParrainId: String(beneficiaireId) });
        this.updateBeneficiaireInfo(String(beneficiaireId));
    }
    
    // Date de début de soins calculée
    dateDebutSoins = computed(() => {
        // Trigger pour forcer le recalcul quand le formulaire change
        this.dateFormTrigger();
        
        if (!this.cotisationForm) return '';
        
        const dateCotisation = this.cotisationForm.get('dateCotisation')?.value;
        const periodeObservation = this.cotisationForm.get('periodeObservation')?.value;
        
        if (!dateCotisation || periodeObservation === null || periodeObservation === undefined) {
            return '';
        }
        
        const date = new Date(dateCotisation);
        date.setDate(date.getDate() + parseInt(periodeObservation));
        
        return date.toLocaleDateString('fr-FR');
    });

    ngOnInit(): void {
        this.initForm();
        this.loadParrains();
        this.loadBeneficiaires();
        this.loadPacks();
        
        // Vérifier si un parrainId est passé en paramètre
        this.route.queryParams.subscribe(params => {
            if (params['parrainId']) {
                setTimeout(() => this.preselectParrain(params['parrainId']), 500);
            }
        });
        
        // Écouter les changements pour recalculer la date de début de soins
        setTimeout(() => {
            this.cotisationForm.get('dateCotisation')?.valueChanges.subscribe(() => {
                this.dateFormTrigger.update(v => v + 1);
            });
            
            this.cotisationForm.get('periodeObservation')?.valueChanges.subscribe(() => {
                this.dateFormTrigger.update(v => v + 1);
            });
        }, 0);
    }

    ngAfterViewInit(): void {
        setTimeout(() => createIcons({ icons }), 100);
    }

    initForm(): void {
        const currentUser = this.authService.getCurrentUser();
        const dureeObservation = currentUser?.mutuelleDureeObservationMois || 0;
        
        this.cotisationForm = this.fb.group({
            parrainId: ['', Validators.required],
            beneficiaireParrainId: ['', Validators.required],
            dateCotisation: [new Date().toISOString().split('T')[0], Validators.required],
            periodeObservation: [dureeObservation, [Validators.required, Validators.min(0)]]
        });

        // Écouter les changements du parrain pour mettre à jour les infos et filtrer les bénéficiaires
        this.cotisationForm.get('parrainId')?.valueChanges.subscribe((parrainId) => {
            this.selectedParrainId.set(parrainId || ''); // Mettre à jour le signal
            this.updateParrainInfo(parrainId);
            // Reset bénéficiaire si parrain change
            this.cotisationForm.get('beneficiaireParrainId')?.setValue('');
            this.selectedParrainInfo.set(null); // Reset les infos affichées
        });
    }

    loadParrains(): void {
        this.parrainService.getParrains(0, 1000, 'nom,asc').subscribe({
            next: (response) => {
                const parrains = response.content || [];
                this.parrains.set(parrains);
                
                // Extraire tous les filleuls de tous les parrains
                const filleuls: Filleul[] = [];
                parrains.forEach((parrain: Parrain) => {
                    if (parrain.filleuls && parrain.filleuls.length > 0) {
                        filleuls.push(...parrain.filleuls);
                    }
                });
                this.allFilleuls.set(filleuls);
                
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (error: any) => {
                this.errorMessage.set('Erreur lors du chargement des parrains');
            }
        });
    }

    preselectParrain(parrainId: string): void {
        if (this.parrains().length > 0) {
            this.cotisationForm.patchValue({ parrainId });
            this.updateParrainInfo(parrainId);
        } else {
            // Réessayer après un délai si les parrains ne sont pas encore chargés
            setTimeout(() => this.preselectParrain(parrainId), 200);
        }
    }

    loadBeneficiaires(): void {
        // Ne fait rien car les filleuls sont déjà chargés avec les parrains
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

    // Computed pour filtrer les filleuls selon le parrain sélectionné
    filteredBeneficiaires = computed(() => {
        const parrainId = this.selectedParrainId(); // Utiliser le signal au lieu du formulaire
        if (!parrainId) return [];
        
        // Comparer en tant que string ou number
        const parrain = this.parrains().find(p => String(p.id) === String(parrainId));
        return parrain?.filleuls || [];
    });

    updateParrainInfo(parrainId: string): void {
        // Ne fait plus rien car le système d'adhésion vient du bénéficiaire
        // Cette méthode est conservée pour compatibilité mais ne met plus à jour selectedParrainInfo
    }

    updateBeneficiaireInfo(beneficiaireId: string): void {
        const currentUser = this.authService.getCurrentUser();
        const montantCotisation = currentUser?.mutuelleMontantCotisation || 0;
        
        if (beneficiaireId) {
            // Comparer en tant que string
            const filleul = this.allFilleuls().find(f => String(f.id) === String(beneficiaireId));
            if (filleul) {
                const info = {
                    systemeAdhesionNom: filleul.systemeAdhesionNom || 'N/A',
                    montantCotisation: montantCotisation
                };
                this.selectedParrainInfo.set(info);
            }
        } else {
            this.selectedParrainInfo.set(null);
        }
    }

    onSubmit(): void {
        // Réinitialiser les messages
        this.errorMessage.set(null);
        this.batchResponse.set(null);
        
        // Validation : un parrain doit être sélectionné
        const parrainId = this.selectedParrainId();
        if (!parrainId) {
            this.errorMessage.set('Veuillez sélectionner un parrain');
            return;
        }
        
        // Validation : au moins un bénéficiaire sélectionné
        if (this.selectedBeneficiaires().length === 0) {
            this.errorMessage.set('Veuillez sélectionner au moins un bénéficiaire');
            return;
        }

        // Construire le payload batch
        const batchRequest: CotisationParrainBatchRequest = {
            cotisations: this.selectedBeneficiaires().map(b => {
                const cotisation: any = {
                    adherentId: b.type === 'ADHERENT' ? b.id : null,
                    personneAChargeId: b.type === 'PERSONNE_A_CHARGE' ? b.id : null,
                    dateCotisation: b.dateCotisation,
                    periodeObservation: b.periodeObservation,
                    parrainId: parrainId,
                    montantPaye: b.montantPaye
                };
                
                // Ajouter packId si un pack est sélectionné
                if (b.packId) {
                    cotisation.packId = b.packId;
                }
                
                return cotisation;
            })
        };

        this.isSaving.set(true);

        this.cotisationParrainBatchService.enregistrerCotisationsParrainBatch(batchRequest).subscribe({
            next: (response: CotisationParrainBatchResponse) => {
                this.isSaving.set(false);
                this.batchResponse.set(response);
                
                // Recharger les icônes après affichage des résultats
                setTimeout(() => createIcons({ icons }), 100);
                
                // Si tout s'est bien passé, rediriger après un délai
                if (response.success && response.data.length > 0 && response.erreurs.length === 0) {
                    setTimeout(() => {
                        this.router.navigate(['/cotisations/parrains']);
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
    
    cancel(): void {
        this.router.navigate(['/cotisations/parrains']);
    }
}
