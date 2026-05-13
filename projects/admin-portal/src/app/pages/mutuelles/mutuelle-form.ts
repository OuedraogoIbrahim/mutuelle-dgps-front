import { Component, OnInit, inject, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { MutuelleService } from '../../services/mutuelle.service';
import { InitiativeMutuelleService } from '../../services/initiative-mutuelle.service';
import { StructureAccompagnementService } from '../../services/structure-accompagnement.service';
import { 
    Mutuelle, 
    CreateMutuelleDto, 
    UpdateMutuelleDto, 
    Region, 
    Province, 
    Commune, 
    Union,
    StructureAccompagnement
} from '../../models/mutuelle.models';

@Component({
    selector: 'app-mutuelle-form',
    templateUrl: './mutuelle-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink, FormsModule],
})
export class MutuelleFormComponent implements OnInit {
    mutuelleForm: FormGroup;
    regions: Region[] = [];
    provinces: Province[] = [];
    communes: Commune[] = [];
    unions: Union[] = [];
    structures: StructureAccompagnement[] = [];
    
    // Signaux pour les listes filtrÃ©es
    filteredProvinces = signal<Province[]>([]);
    filteredCommunes = signal<Commune[]>([]);
    
    loading = false;
    saving = false;
    showSuccessModal = false;
    successMessage = '';
    error = '';
    isEditMode = false;
    mutuelleId: string | null = null;

    // Searchable selects
    searchRegion = signal('');
    showRegionDropdown = signal(false);
    filteredRegions = computed(() => {
        const search = this.searchRegion().toLowerCase();
        if (!search) return this.regions;
        return this.regions.filter(r => r.nom.toLowerCase().includes(search));
    });

    searchProvince = signal('');
    showProvinceDropdown = signal(false);
    filteredProvincesList = computed(() => {
        const search = this.searchProvince().toLowerCase();
        if (!search) return this.filteredProvinces();
        return this.filteredProvinces().filter(p => p.nom.toLowerCase().includes(search));
    });

    searchCommune = signal('');
    showCommuneDropdown = signal(false);
    filteredCommunesList = computed(() => {
        const search = this.searchCommune().toLowerCase();
        if (!search) return this.filteredCommunes();
        return this.filteredCommunes().filter(c => c.nom.toLowerCase().includes(search));
    });

    searchUnion = signal('');
    showUnionDropdown = signal(false);
    filteredUnions = computed(() => {
        const search = this.searchUnion().toLowerCase();
        if (!search) return this.unions;
        return this.unions.filter(u => u.intitule?.toLowerCase().includes(search) || false);
    });

    searchStructure = signal('');
    showStructureDropdown = signal(false);
    filteredStructures = computed(() => {
        const search = this.searchStructure().toLowerCase();
        if (!search) return this.structures;
        return this.structures.filter(s => 
            ((s.sigle || '') + ' ' + (s.raisonSociale || '')).toLowerCase().includes(search)
        );
    });

    // Computed pour les types disponibles (exclure Initiative Mutualiste si agrÃ©Ã©e)
    availableTypes = computed(() => {
        const estAgreee = this.mutuelleForm?.get('estAgreee')?.value;
        const allTypes = [
            { value: 'COMMUNAUTAIRE', label: 'Communautaire' },
            { value: 'PROFESSIONNELLE', label: 'Professionnelle' },
            { value: 'INITIATIVE_MUTUALISTE', label: 'Initiative Mutualiste' }
        ];
        
        if (estAgreee) {
            return allTypes.filter(t => t.value !== 'INITIATIVE_MUTUALISTE');
        }
        return allTypes;
    });

    private fb = inject(FormBuilder);
    private mutuelleService = inject(MutuelleService);
    private initiativeMutuelleService = inject(InitiativeMutuelleService);
    private structureService = inject(StructureAccompagnementService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    // PropriÃ©tÃ©s pour les initiatives
    initiativeType: string | null = null;
    federations: any[] = [];

    constructor() {
        this.mutuelleForm = this.fb.group({
            code: [{ value: '', disabled: true }, Validators.required],
            nom: ['', Validators.required],
            abbreviation: [''],
            type: ['COMMUNAUTAIRE', Validators.required],
            estAgreee: [false, Validators.required],
            statut: ['ACTIVE', Validators.required],
            unionId: [''],
            structureAccompagnementId: [''],
            regionId: ['', Validators.required],
            provinceId: [''],
            communeId: [''],
            montantCotisation: [0, [Validators.required, Validators.min(0)]],
            dureeObservationMois: [3, Validators.min(1)],
            alerteNombreContact: [5],
            alerteNombreMandatParPersonne: [2],
            alerteDureePenaliteJours: [30],
            mail: ['', Validators.email],
            telephone: [''],
            siteWeb: [''],
            adresse: [''],
            categorie: ['']
        });
    }

    ngOnInit() {
        // VÃ©rifier si c'est une initiative ou une mutuelle
        const type = this.route.snapshot.queryParamMap.get('type');
        this.initiativeType = type && ['MUTUELLE', 'UNION', 'FEDERATION'].includes(type) ? type : null;
        
        const id = this.route.snapshot.paramMap.get('id');
        
        if (this.initiativeType) {
            // C'est une initiative - charger les donnÃ©es appropriÃ©es
            if (id && id !== 'new') {
                this.isEditMode = true;
                this.mutuelleId = id;
                this.setupInitiativeForm();
                this.loadInitiative(id, this.initiativeType);
            } else {
                this.setupInitiativeForm();
            }
        } else {
            // C'est une mutuelle ordinaire
            this.loadRegions();
            this.loadProvinces();
            this.loadCommunes();
            this.loadUnions();
            this.loadStructures();
            
            // Ã‰couter les changements de rÃ©gion pour filtrer les provinces
            this.mutuelleForm.get('regionId')?.valueChanges.subscribe((regionId) => {
                this.onRegionChange(regionId);
            });

            // Ã‰couter les changements de province pour filtrer les communes
            this.mutuelleForm.get('provinceId')?.valueChanges.subscribe((provinceId) => {
                this.onProvinceChange(provinceId);
            });
            
            // Ã‰couter les changements de "estAgreee" pour gÃ©rer le champ code et les types disponibles
            this.mutuelleForm.get('estAgreee')?.valueChanges.subscribe((estAgreee) => {
                const codeControl = this.mutuelleForm.get('code');
                const typeControl = this.mutuelleForm.get('type');
                
                if (estAgreee) {
                    // Si agrÃ©e = true
                    codeControl?.setValidators([Validators.required]);
                    codeControl?.enable();
                    
                    // Si le type sÃ©lectionnÃ© est INITIATIVE_MUTUALISTE, le changer Ã  COMMUNAUTAIRE
                    if (typeControl?.value === 'INITIATIVE_MUTUALISTE') {
                        typeControl?.setValue('COMMUNAUTAIRE', { emitEvent: false });
                    }
                } else {
                    // Si agrÃ©e = false
                    codeControl?.setValidators([]);
                    codeControl?.disable();
                    codeControl?.reset();
                }
                codeControl?.updateValueAndValidity({ emitEvent: false });
                this.cdr.detectChanges();
            });
            
            // Ã‰couter les changements de "type" pour gÃ©rer le champ categorie
            this.mutuelleForm.get('type')?.valueChanges.subscribe((type) => {
                const categorieControl = this.mutuelleForm.get('categorie');
                
                if (type === 'INITIATIVE_MUTUALISTE') {
                    // Si type est INITIATIVE_MUTUALISTE, le champ categorie devient requis
                    categorieControl?.setValidators([Validators.required]);
                } else {
                    // Sinon, pas requis
                    categorieControl?.setValidators([]);
                    categorieControl?.reset();
                }
                categorieControl?.updateValueAndValidity({ emitEvent: false });
                this.cdr.detectChanges();
            });
            
            this.mutuelleId = this.route.snapshot.paramMap.get('id');
            if (this.mutuelleId && this.mutuelleId !== 'new') {
                this.isEditMode = true;
                this.loadMutuelle(this.mutuelleId);
            }
        }
    }

    loadRegions() {
        this.mutuelleService.getAllRegions().subscribe({
            next: (regions) => {
                this.regions = Array.isArray(regions) ? regions.sort((a, b) => a.nom.localeCompare(b.nom)) : [];
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.regions = [];
                this.error = 'Impossible de charger les rÃ©gions.';
                this.cdr.detectChanges();
            }
        });
    }

    loadProvinces() {
        this.mutuelleService.getAllProvinces().subscribe({
            next: (provinces) => {
                this.provinces = Array.isArray(provinces) ? provinces.sort((a, b) => a.nom.localeCompare(b.nom)) : [];
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.provinces = [];
                this.cdr.detectChanges();
            }
        });
    }

    loadCommunes() {
        this.mutuelleService.getAllCommunes().subscribe({
            next: (communes) => {
                this.communes = Array.isArray(communes) ? communes.sort((a, b) => a.nom.localeCompare(b.nom)) : [];
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.communes = [];
                this.cdr.detectChanges();
            }
        });
    }

    loadUnions() {
        this.mutuelleService.getAllUnions().subscribe({
            next: (unions) => {
                this.unions = Array.isArray(unions) ? unions : [];
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.unions = [];
                this.cdr.detectChanges();
                this.cdr.detectChanges();
            }
        });
    }

    loadStructures() {
        this.structureService.getAllStructures().subscribe({
            next: (structures) => {
                this.structures = Array.isArray(structures) ? structures : [];
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.structures = [];
                this.cdr.detectChanges();
            }
        });
    }

    loadMutuelle(id: string) {
        this.loading = true;
        this.mutuelleService.getMutuelleById(id).subscribe({
            next: (mutuelle) => {
                
                // Ã‰TAPE 1: Filtrer les provinces par la rÃ©gion
                if (mutuelle.region?.id) {
                    this.filterProvincesByRegion(mutuelle.region.id);
                }
                
                // Ã‰TAPE 2: Filtrer les communes par la province
                if (mutuelle.province?.id) {
                    this.filterCommunesByProvince(mutuelle.province.id);
                }
                
                // Ã‰TAPE 3: Ensuite mettre Ã  jour le formulaire avec toutes les valeurs
                // Les signaux filteredProvinces et filteredCommunes sont maintenant peuplÃ©s
                // Donc getSelectedProvinceName() et getSelectedCommuneName() trouveront les valeurs
                this.mutuelleForm.patchValue({
                    code: mutuelle.code,
                    nom: mutuelle.nom,
                    abbreviation: mutuelle.abbreviation || '',
                    type: mutuelle.type,
                    estAgreee: mutuelle.estAgreee,
                    statut: mutuelle.statut,
                    unionId: mutuelle.union?.id || '',
                    structureAccompagnementId: mutuelle.structureAccompagnement?.id || '',
                    regionId: mutuelle.region?.id || '',
                    provinceId: mutuelle.province?.id || '',
                    communeId: mutuelle.commune?.id || '',
                    montantCotisation: mutuelle.montantCotisation,
                    dureeObservationMois: mutuelle.dureeObservationMois,
                    alerteNombreContact: mutuelle.alerteNombreContact || 5,
                    alerteNombreMandatParPersonne: mutuelle.alerteNombreMandatParPersonne || 2,
                    alerteDureePenaliteJours: mutuelle.alerteDureePenaliteJours || 30,
                    mail: mutuelle.mail || '',
                    telephone: mutuelle.telephone || '',
                    siteWeb: mutuelle.siteWeb || '',
                    adresse: mutuelle.adresse || '',
                    categorie: mutuelle.categorie || ''
                }, { emitEvent: false });
                
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger la mutuelle.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.mutuelleForm.invalid) {
            this.mutuelleForm.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.error = '';
        this.cdr.detectChanges();

        const formValue = this.mutuelleForm.value;
        

        // Si c'est une initiative (MUTUELLE, FEDERATION ou UNION)
        if (this.initiativeType) {
            const payload = this.buildInitiativePayload(formValue, this.initiativeType);

            if (this.isEditMode && this.mutuelleId) {
                // UPDATE initiative
                this.initiativeMutuelleService.updateInitiativeMutuelle(this.mutuelleId, payload, this.initiativeType).subscribe({
                    next: () => {
                        this.saving = false;
                        this.notificationService.success(`Initiative ${this.initiativeType} modifiÃ©e avec succÃ¨s`);
                        this.cdr.detectChanges();
                        // Rediriger vers la liste des initiatives
                        setTimeout(() => this.router.navigate(['/initiatives-mutuelles']), 500);
                    },
                    error: (err: any) => {
                        this.error = err.error?.message || 'Erreur lors de la modification de l\'initiative';
                        this.saving = false;
                        this.cdr.detectChanges();
                    }
                });
            } else {
                // CREATE initiative (nouvelle)
                this.initiativeMutuelleService.createInitiativeMutuelle(payload, this.initiativeType).subscribe({
                    next: () => {
                        this.saving = false;
                        this.notificationService.success(`Initiative ${this.initiativeType} crÃ©Ã©e avec succÃ¨s`);
                        this.cdr.detectChanges();
                        // Rediriger vers la liste des initiatives
                        setTimeout(() => this.router.navigate(['/initiatives-mutuelles']), 500);
                    },
                    error: (err: any) => {
                        this.error = err.error?.message || 'Erreur lors de la crÃ©ation de l\'initiative';
                        this.saving = false;
                        this.cdr.detectChanges();
                    }
                });
            }
        } else {
            // C'est une mutuelle ordinaire (route traditionnelle /mutuelles)

            if (this.isEditMode && this.mutuelleId) {
                const updateData: UpdateMutuelleDto = {
                    code: formValue.code,
                    nom: formValue.nom,
                    abbreviation: formValue.abbreviation || undefined,
                    type: formValue.type,
                    estAgreee: formValue.estAgreee,
                    statut: formValue.statut,
                    unionId: formValue.unionId && formValue.unionId !== '' ? formValue.unionId : null,
                    structureAccompagnementId: formValue.structureAccompagnementId && formValue.structureAccompagnementId !== '' ? formValue.structureAccompagnementId : null,
                    regionId: formValue.regionId && formValue.regionId !== '' ? formValue.regionId : undefined,
                    provinceId: formValue.provinceId && formValue.provinceId !== '' ? formValue.provinceId : null,
                    communeId: formValue.communeId && formValue.communeId !== '' ? formValue.communeId : null,
                    montantCotisation: formValue.montantCotisation,
                    dureeObservationMois: formValue.dureeObservationMois,
                    alerteNombreContact: formValue.alerteNombreContact || undefined,
                    alerteNombreMandatParPersonne: formValue.alerteNombreMandatParPersonne || undefined,
                    alerteDureePenaliteJours: formValue.alerteDureePenaliteJours || undefined,
                    mail: formValue.mail || undefined,
                    telephone: formValue.telephone || undefined,
                    siteWeb: formValue.siteWeb || undefined,
                    adresse: formValue.adresse || undefined,
                    categorie: formValue.type === 'INITIATIVE_MUTUALISTE' ? formValue.categorie : undefined
                };


                this.mutuelleService.updateMutuelle(this.mutuelleId, updateData).subscribe({
                    next: () => {
                        this.saving = false;
                        this.notificationService.success('Mutuelle modifiÃ©e avec succÃ¨s');
                        this.cdr.detectChanges();
                        // Rediriger vers la liste avec un message de succÃ¨s
                        setTimeout(() => this.router.navigate(['/mutuelles']), 500);
                    },
                    error: (err: any) => {
                        this.error = err.error?.message || 'Erreur lors de la modification de la mutuelle';
                        this.saving = false;
                        this.cdr.detectChanges();
                    }
                });
            } else {
                const createData: CreateMutuelleDto = {
                    code: formValue.code,
                    nom: formValue.nom,
                    abbreviation: formValue.abbreviation || undefined,
                    type: formValue.type,
                    estAgreee: formValue.estAgreee,
                    statut: formValue.statut,
                    unionId: formValue.unionId && formValue.unionId !== '' ? formValue.unionId : null,
                    structureAccompagnementId: formValue.structureAccompagnementId && formValue.structureAccompagnementId !== '' ? formValue.structureAccompagnementId : null,
                    regionId: formValue.regionId && formValue.regionId !== '' ? formValue.regionId : undefined,
                    provinceId: formValue.provinceId && formValue.provinceId !== '' ? formValue.provinceId : null,
                    communeId: formValue.communeId && formValue.communeId !== '' ? formValue.communeId : null,
                    montantCotisation: formValue.montantCotisation,
                    dureeObservationMois: formValue.dureeObservationMois,
                    alerteNombreContact: formValue.alerteNombreContact || undefined,
                    alerteNombreMandatParPersonne: formValue.alerteNombreMandatParPersonne || undefined,
                    alerteDureePenaliteJours: formValue.alerteDureePenaliteJours || undefined,
                    mail: formValue.mail || undefined,
                    telephone: formValue.telephone || undefined,
                    siteWeb: formValue.siteWeb || undefined,
                    adresse: formValue.adresse || undefined,
                    categorie: formValue.type === 'INITIATIVE_MUTUALISTE' ? formValue.categorie : undefined
                };


                this.mutuelleService.createMutuelle(createData).subscribe({
                    next: () => {
                        this.saving = false;
                        this.notificationService.success('Mutuelle crÃ©Ã©e avec succÃ¨s');
                        this.cdr.detectChanges();
                        // Rediriger vers la liste avec un message de succÃ¨s
                        setTimeout(() => this.router.navigate(['/mutuelles']), 500);
                    },
                    error: (err: any) => {
                        this.error = err.error?.message || 'Erreur lors de la crÃ©ation de la mutuelle';
                        this.saving = false;
                        this.cdr.detectChanges();
                    }
                });
            }
        }
    }

    onSuccessModalClose() {
        this.showSuccessModal = false;
        this.router.navigate(['/mutuelles']);
    }

    reloadComponent() {
        // Rediriger vers la liste appropriÃ©e
        if (this.initiativeType) {
            this.router.navigate(['/initiatives-mutuelles']);
        } else {
            this.router.navigate(['/mutuelles']);
        }
    }

    /**
     * Gestionnaire de changement de rÃ©gion
     * Filtre les provinces et rÃ©initialise les sÃ©lections dÃ©pendantes
     */
    onRegionChange(regionId: string) {
        
        if (regionId && regionId !== '') {
            this.filterProvincesByRegion(regionId);
        } else {
            // Si aucune rÃ©gion sÃ©lectionnÃ©e, afficher toutes les provinces
            this.filteredProvinces.set([...this.provinces]);
        }
        
        // RÃ©initialiser les sÃ©lections dÃ©pendantes
        this.mutuelleForm.patchValue({
            provinceId: '',
            communeId: ''
        }, { emitEvent: false });
        
        // RÃ©initialiser les signaux de recherche et dropdowns
        this.searchProvince.set('');
        this.showProvinceDropdown.set(false);
        this.searchCommune.set('');
        this.showCommuneDropdown.set(false);
        
        // RÃ©initialiser les communes filtrÃ©es
        this.filteredCommunes.set([]);
        this.cdr.detectChanges();
    }

    /**
     * Gestionnaire de changement de province
     * Filtre les communes
     */
    onProvinceChange(provinceId: string) {
        
        if (provinceId && provinceId !== '') {
            this.filterCommunesByProvince(provinceId);
        } else {
            // Si aucune province sÃ©lectionnÃ©e, vider les communes
            this.filteredCommunes.set([]);
        }
        
        // RÃ©initialiser la sÃ©lection de commune
        this.mutuelleForm.patchValue({
            communeId: ''
        }, { emitEvent: false });
        
        // RÃ©initialiser les signaux de recherche et dropdown
        this.searchCommune.set('');
        this.showCommuneDropdown.set(false);
        
        this.cdr.detectChanges();
    }

    /**
     * Filtre les provinces en fonction de la rÃ©gion sÃ©lectionnÃ©e
     */
    private filterProvincesByRegion(regionId: string) {
        const filtered = this.provinces.filter(p => p.region?.id === regionId).sort((a, b) => a.nom.localeCompare(b.nom));
        this.filteredProvinces.set(filtered);
    }

    /**
     * Filtre les communes en fonction de la province sÃ©lectionnÃ©e
     */
    private filterCommunesByProvince(provinceId: string) {
        const filtered = this.communes.filter(c => c.province?.id === provinceId).sort((a, b) => a.nom.localeCompare(b.nom));
        this.filteredCommunes.set(filtered);
    }

    // ========== MÃ‰THODES POUR SEARCHABLE SELECTS ==========

    onSearchInput(signal: any, event: any) {
        const value = (event.target as HTMLInputElement)?.value || '';
        signal.set(value);
    }

    toggleRegionDropdown() {
        this.showRegionDropdown.set(!this.showRegionDropdown());
        if (this.showRegionDropdown()) {
            this.searchRegion.set('');
        }
    }

    selectRegion(region: Region) {
        this.mutuelleForm.patchValue({ regionId: region.id }, { emitEvent: false });
        this.onRegionChange(region.id);
        this.searchRegion.set('');
        this.showRegionDropdown.set(false);
    }

    getSelectedRegionName(): string {
        const regionId = this.mutuelleForm.get('regionId')?.value;
        if (!regionId) return '';
        return this.regions.find(r => r.id === regionId)?.nom || '';
    }

    toggleProvinceDropdown() {
        if (!this.mutuelleForm.get('regionId')?.value) return;
        this.showProvinceDropdown.set(!this.showProvinceDropdown());
        if (this.showProvinceDropdown()) {
            this.searchProvince.set('');
        }
    }

    selectProvince(province: Province) {
        this.mutuelleForm.patchValue({ provinceId: province.id }, { emitEvent: false });
        this.onProvinceChange(province.id);
        this.searchProvince.set('');
        this.showProvinceDropdown.set(false);
    }

    getSelectedProvinceName(): string {
        const provinceId = this.mutuelleForm.get('provinceId')?.value;
        if (!provinceId) return '';
        return this.filteredProvinces().find(p => p.id === provinceId)?.nom || '';
    }

    toggleCommuneDropdown() {
        if (!this.mutuelleForm.get('provinceId')?.value) return;
        this.showCommuneDropdown.set(!this.showCommuneDropdown());
        if (this.showCommuneDropdown()) {
            this.searchCommune.set('');
        }
    }

    selectCommune(commune: Commune) {
        this.mutuelleForm.patchValue({ communeId: commune.id }, { emitEvent: false });
        this.searchCommune.set('');
        this.showCommuneDropdown.set(false);
    }

    getSelectedCommuneName(): string {
        const communeId = this.mutuelleForm.get('communeId')?.value;
        if (!communeId) return '';
        return this.filteredCommunes().find(c => c.id === communeId)?.nom || '';
    }

    toggleUnionDropdown() {
        this.showUnionDropdown.set(!this.showUnionDropdown());
        if (this.showUnionDropdown()) {
            this.searchUnion.set('');
        }
    }

    selectUnion(union: Union) {
        this.mutuelleForm.patchValue({ unionId: union.id });
        this.searchUnion.set('');
        this.showUnionDropdown.set(false);
    }

    getSelectedUnionName(): string {
        const unionId = this.mutuelleForm.get('unionId')?.value;
        if (!unionId) return '';
        return this.unions.find(u => u.id === unionId)?.intitule || '';
    }

    toggleStructureDropdown() {
        this.showStructureDropdown.set(!this.showStructureDropdown());
        if (this.showStructureDropdown()) {
            this.searchStructure.set('');
        }
    }

    selectStructure(structure: StructureAccompagnement) {
        this.mutuelleForm.patchValue({ structureAccompagnementId: structure.id });
        this.searchStructure.set('');
        this.showStructureDropdown.set(false);
    }

    getSelectedStructureName(): string {
        const structureId = this.mutuelleForm.get('structureAccompagnementId')?.value;
        if (!structureId) return '';
        const structure = this.structures.find(s => s.id === structureId);
        return structure ? `${structure.sigle} - ${structure.raisonSociale}` : '';
    }

    // ========== MÃ‰THODES POUR INITIATIVES ==========

    /**
     * Configure le formulaire en fonction du type d'initiative
     */
    setupInitiativeForm() {
        // RÃ©initialiser le groupe de formulaire avec les contrÃ´les appropriÃ©s au type
        if (this.initiativeType === 'MUTUELLE') {
            this.mutuelleForm = this.fb.group({
                code: [{ value: '', disabled: true }, Validators.required],
                nom: ['', Validators.required],
                abbreviation: [''],
                categorie: [''],
                mail: ['', Validators.email],
                adresse: [''],
                telephone: [''],
                siteWeb: [''],
                statut: ['ACTIVE', Validators.required],
                estAgreee: [false, Validators.required],
                montantCotisation: [0, [Validators.required, Validators.min(0)]],
                dureeObservationMois: [3, Validators.min(1)],
                alerteNombreContact: [5],
                alerteNombreMandatParPersonne: [2],
                alerteDureePenaliteJours: [30],
                regionId: ['', Validators.required],
                provinceId: [''],
                communeId: [''],
                structureAccompagnementId: ['']
            });
            
            // Charger les donnÃ©es rÃ©fÃ©rentiels pour MUTUELLE
            this.loadRegions();
            this.loadProvinces();
            this.loadCommunes();
            this.loadStructures();
            
            // Setup des Ã©couteurs de changement
            this.setupMutuelleListeners();
        } else if (this.initiativeType === 'FEDERATION') {
            this.mutuelleForm = this.fb.group({
                code: [{ value: '', disabled: true }, Validators.required],
                nom: ['', Validators.required],
                sigle: [''],
                adresse: [''],
                siege: [''],
                telephone: [''],
                email: ['', Validators.email],
                dateCreation: [''],
                description: [''],
                nomPresident: [''],
                prenomPresident: [''],
                telephonePresident: [''],
                numeroImmatriculation: [''],
                numeroArrete: ['']
            });
        } else if (this.initiativeType === 'UNION') {
            this.mutuelleForm = this.fb.group({
                code: [{ value: '', disabled: true }, Validators.required],
                intitule: ['', Validators.required],
                abreviation: [''],
                regionId: ['', Validators.required],
                federationId: ['', Validators.required],
                telephone: [''],
                email: ['', Validators.email],
                adresse: [''],
                statut: ['ACTIVE', Validators.required],
                description: [''],
                numeroImmatriculation: [''],
                numeroArrete: ['']
            });
            
            // Charger les donnÃ©es rÃ©fÃ©rentiels pour UNION
            this.loadRegions();
            this.loadFederations();
            
            // Setup des Ã©couteurs de changement
            this.setupUnionListeners();
        }
    }

    /**
     * Setup des Ã©couteurs pour les initiatives MUTUELLE
     */
    setupMutuelleListeners() {
        // Ã‰couter les changements de rÃ©gion
        this.mutuelleForm.get('regionId')?.valueChanges.subscribe((regionId) => {
            this.onRegionChange(regionId);
        });

        // Ã‰couter les changements de province
        this.mutuelleForm.get('provinceId')?.valueChanges.subscribe((provinceId) => {
            this.onProvinceChange(provinceId);
        });

        // Ã‰couter les changements de "estAgreee" pour gÃ©rer le champ code et les types disponibles
        this.mutuelleForm.get('estAgreee')?.valueChanges.subscribe((estAgreee) => {
            const codeControl = this.mutuelleForm.get('code');
            
            if (estAgreee) {
                codeControl?.setValidators([Validators.required]);
                codeControl?.enable();
            } else {
                codeControl?.setValidators([]);
                codeControl?.disable();
                codeControl?.reset();
            }
            codeControl?.updateValueAndValidity({ emitEvent: false });
            this.cdr.detectChanges();
        });
    }

    /**
     * Setup des Ã©couteurs pour les initiatives UNION
     */
    setupUnionListeners() {
        // Les Ã©couteurs spÃ©cifiques Ã  UNION si nÃ©cessaire
    }

    /**
     * Charge les fÃ©dÃ©rations (pour les UNION)
     */
    loadFederations() {
        this.initiativeMutuelleService.getAllFederations().subscribe({
            next: (federations) => {
                this.federations = Array.isArray(federations) ? federations : [];
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.federations = [];
                this.cdr.detectChanges();
            }
        });
    }

    /**
     * Charge l'initiative d'un type spÃ©cifique
     */
    loadInitiative(id: string, type: string) {
        this.loading = true;
        this.initiativeMutuelleService.getInitiativeMutuellById(id, type).subscribe({
            next: (initiative) => {
                this.loadInitiativeDataIntoForm(initiative, type);
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || `Impossible de charger l'initiative`;
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    /**
     * Remplit le formulaire avec les donnÃ©es de l'initiative
     */
    loadInitiativeDataIntoForm(initiative: any, type: string) {
        if (type === 'MUTUELLE') {
            // Filtrer les provinces et communes si nÃ©cessaire
            if (initiative.region?.id) {
                this.filterProvincesByRegion(initiative.region.id);
            }
            
            if (initiative.province?.id) {
                this.filterCommunesByProvince(initiative.province.id);
            }

            this.mutuelleForm.patchValue({
                code: initiative.code,
                nom: initiative.nom,
                abbreviation: initiative.abbreviation || '',
                categorie: initiative.categorie || '',
                mail: initiative.mail || '',
                adresse: initiative.adresse || '',
                telephone: initiative.telephone || '',
                siteWeb: initiative.siteWeb || '',
                statut: initiative.statut || 'ACTIVE',
                estAgreee: initiative.estAgreee || false,
                montantCotisation: initiative.montantCotisation || 0,
                dureeObservationMois: initiative.dureeObservationMois || 3,
                alerteNombreContact: initiative.alertes?.nombreContact || 5,
                alerteNombreMandatParPersonne: initiative.alertes?.nombreMandatParPersonne || 2,
                alerteDureePenaliteJours: initiative.alertes?.dureePenaliteJours || 30,
                regionId: initiative.region?.id || '',
                provinceId: initiative.province?.id || '',
                communeId: initiative.commune?.id || '',
                structureAccompagnementId: initiative.structureAccompagnement?.id || ''
            }, { emitEvent: false });
        } else if (type === 'FEDERATION') {
            this.mutuelleForm.patchValue({
                code: initiative.code,
                nom: initiative.nom,
                sigle: initiative.sigle || '',
                adresse: initiative.adresse || '',
                siege: initiative.siege || '',
                telephone: initiative.telephone || '',
                email: initiative.email || '',
                dateCreation: initiative.dateCreation || '',
                description: initiative.description || '',
                nomPresident: initiative.nomPresident || '',
                prenomPresident: initiative.prenomPresident || '',
                telephonePresident: initiative.telephonePresident || '',
                numeroImmatriculation: initiative.numeroImmatriculation || '',
                numeroArrete: initiative.numeroArrete || ''
            }, { emitEvent: false });
        } else if (type === 'UNION') {
            // Filtrer les provinces si nÃ©cessaire
            if (initiative.region?.id) {
                this.filterProvincesByRegion(initiative.region.id);
            }

            this.mutuelleForm.patchValue({
                code: initiative.code,
                intitule: initiative.intitule || '',
                abreviation: initiative.abreviation || '',
                regionId: initiative.region?.id || '',
                federationId: initiative.federation?.id || '',
                telephone: initiative.telephone || '',
                email: initiative.email || '',
                adresse: initiative.adresse || '',
                statut: initiative.statut || 'ACTIVE',
                description: initiative.description || '',
                numeroImmatriculation: initiative.numeroImmatriculation || '',
                numeroArrete: initiative.numeroArrete || ''
            }, { emitEvent: false });
        }
    }

    /**
     * PrÃ©pare le payload d'envoi selon le type d'initiative
     */
    buildInitiativePayload(formValue: any, type: string): any {
        if (type === 'MUTUELLE') {
            return {
                code: formValue.code,
                nom: formValue.nom,
                abbreviation: formValue.abbreviation || undefined,
                categorie: formValue.categorie || undefined,
                mail: formValue.mail || undefined,
                adresse: formValue.adresse || undefined,
                telephone: formValue.telephone || undefined,
                siteWeb: formValue.siteWeb || undefined,
                statut: formValue.statut,
                estAgreee: formValue.estAgreee,
                montantCotisation: formValue.montantCotisation,
                dureeObservationMois: formValue.dureeObservationMois,
                alertes: {
                    nombreContact: formValue.alerteNombreContact || 5,
                    nombreMandatParPersonne: formValue.alerteNombreMandatParPersonne || 2,
                    dureePenaliteJours: formValue.alerteDureePenaliteJours || 30
                },
                regionId: formValue.regionId && formValue.regionId !== '' ? formValue.regionId : undefined,
                provinceId: formValue.provinceId && formValue.provinceId !== '' ? formValue.provinceId : null,
                communeId: formValue.communeId && formValue.communeId !== '' ? formValue.communeId : null,
                structureAccompagnementId: formValue.structureAccompagnementId && formValue.structureAccompagnementId !== '' ? formValue.structureAccompagnementId : null
            };
        } else if (type === 'FEDERATION') {
            return {
                code: formValue.code,
                nom: formValue.nom,
                sigle: formValue.sigle || undefined,
                adresse: formValue.adresse || undefined,
                siege: formValue.siege || undefined,
                telephone: formValue.telephone || undefined,
                email: formValue.email || undefined,
                dateCreation: formValue.dateCreation || undefined,
                description: formValue.description || undefined,
                nomPresident: formValue.nomPresident || undefined,
                prenomPresident: formValue.prenomPresident || undefined,
                telephonePresident: formValue.telephonePresident || undefined,
                numeroImmatriculation: formValue.numeroImmatriculation || undefined,
                numeroArrete: formValue.numeroArrete || undefined
            };
        } else if (type === 'UNION') {
            return {
                code: formValue.code,
                intitule: formValue.intitule,
                abreviation: formValue.abreviation || undefined,
                regionId: formValue.regionId && formValue.regionId !== '' ? formValue.regionId : undefined,
                federationId: formValue.federationId && formValue.federationId !== '' ? formValue.federationId : undefined,
                telephone: formValue.telephone || undefined,
                email: formValue.email || undefined,
                adresse: formValue.adresse || undefined,
                statut: formValue.statut,
                description: formValue.description || undefined,
                numeroImmatriculation: formValue.numeroImmatriculation || undefined,
                numeroArrete: formValue.numeroArrete || undefined
            };
        }
        return formValue;
    }
}

