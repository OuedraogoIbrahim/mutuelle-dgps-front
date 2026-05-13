import { Component, OnInit, inject, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { InitiativeMutuelleService } from '../../services/initiative-mutuelle.service';
import { RegionService } from '../../services/region.service';
import { StructureAccompagnementService } from '../../services/structure-accompagnement.service';
import { InitiativeDetail, Region, Province, Commune } from '../../models/mutuelle.models';
import { StructureAccompagnement } from '../../models/structure-accompagnement.models';

@Component({
  selector: 'app-initiative-mutuelle-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './initiative-mutuelle-form.html',
  styleUrls: ['./initiative-mutuelle-form.css']
})
export class InitiativeMutuelleFormComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private initiativeMutuelleService = inject(InitiativeMutuelleService);
  private regionService = inject(RegionService);
  private structureService = inject(StructureAccompagnementService);
  private cdr = inject(ChangeDetectorRef);
  private notificationService = inject(NotificationService);

  form!: FormGroup;
  initiative: InitiativeDetail | null = null;
  loading = false;
  submitting = false;
  error = '';
  initiativeType: string | null = null;
  isEditMode = false;

  // Reference data
  regions: Region[] = [];
  provinces: Province[] = [];
  communes: Commune[] = [];
  structures: StructureAccompagnement[] = [];
  federations: any[] = [];
  categories = ['COMMUNAUTAIRE', 'PROFESSIONNELLE'];

  // Signaux pour les listes filtrÃ©es
  filteredProvinces = signal<Province[]>([]);
  isAgreed = signal<boolean>(false);
  filteredCommunes = signal<Commune[]>([]);

  // Computed pour afficher les provinces filtrÃ©es
  displayProvinces = computed(() => {
    const provinces = this.filteredProvinces();
    return provinces;
  });
  
  // Computed pour afficher les communes filtrÃ©es
  displayCommunes = computed(() => {
    const communes = this.filteredCommunes();
    return communes;
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    const type = this.route.snapshot.queryParamMap.get('type');

    if (!type || !['MUTUELLE', 'FEDERATION', 'UNION'].includes(type)) {
      this.error = 'Type invalide. AcceptÃ©s: MUTUELLE, FEDERATION, UNION';
      return;
    }

    this.initiativeType = type;
    this.loadReferenceData();

    if (id) {
      this.isEditMode = true;
      this.loadInitiative(id, type);
    } else {
      this.setupForm(type);
    }
  }

  loadReferenceData() {
    
    this.regionService.getAllRegions().subscribe({
      next: (regions: Region[]) => {
        this.regions = regions;
        // Initialize all provinces filtered to empty
        this.filteredProvinces.set([]);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
      }
    });

    // Load all provinces upfront
    this.initiativeMutuelleService.getAllProvinces().subscribe({
      next: (provinces: Province[]) => {
        this.provinces = provinces || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.provinces = [];
      }
    });

    // Load all communes upfront
    this.initiativeMutuelleService.getAllCommunes().subscribe({
      next: (communes: Commune[]) => {
        this.communes = communes || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.communes = [];
      }
    });

    // Load all structures
    this.structureService.getAllStructures().subscribe({
      next: (structures: StructureAccompagnement[]) => {
        this.structures = structures || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.structures = [];
      }
    });

    // Load all federations
    this.initiativeMutuelleService.getAllFederations().subscribe({
      next: (federations: any[]) => {
        this.federations = federations || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.federations = [];
      }
    });
  }

  private setupFormWatchers() {
    if (!this.form) {
      return;
    }

    // Watch for region changes
    this.form.get('regionId')?.valueChanges.subscribe((regionId: string) => {
      if (regionId && regionId !== '') {
        this.onRegionChange(regionId);
      } else {
        // Reset if no region selected
        this.filteredProvinces.set([]);
        this.filteredCommunes.set([]);
        this.form.get('provinceId')?.setValue('', { emitEvent: false });
        this.form.get('communeId')?.setValue('', { emitEvent: false });
      }
    });

    // Watch for province changes
    this.form.get('provinceId')?.valueChanges.subscribe((provinceId: string) => {
      if (provinceId && provinceId !== '') {
        this.onProvinceChange(provinceId);
      } else {
        // Reset communes if no province selected
        this.filteredCommunes.set([]);
        this.form.get('communeId')?.setValue('', { emitEvent: false });
      }
    });

    // On initial load: filter data IF values already exist (edit mode)
    const initialRegionId = this.form.get('regionId')?.value;
    const initialProvinceId = this.form.get('provinceId')?.value;
    const initialCommuneId = this.form.get('communeId')?.value;
    

    if (initialRegionId && initialRegionId !== '') {
      // Filter provinces for this region WITHOUT resetting the province value
      const filtered = this.provinces.filter(p => p.region?.id === initialRegionId);
      this.filteredProvinces.set(filtered);

      // If there's also a province selected, filter communes for that province
      if (initialProvinceId && initialProvinceId !== '') {
        const filteredCommunes = this.communes.filter(c => c.province?.id === initialProvinceId);
        this.filteredCommunes.set(filteredCommunes);
      }
    }
  }

  /**
   * Filter provinces by selected region
   */
  private onRegionChange(regionId: string) {
    if (regionId) {
      const filtered = this.provinces.filter(p => {
        return p.region?.id === regionId;
      });
      this.filteredProvinces.set(filtered);
      // Reset dependent selections
      this.form.get('provinceId')?.setValue('', { emitEvent: false });
      this.form.get('communeId')?.setValue('', { emitEvent: false });
      this.filteredCommunes.set([]);
    } else {
      this.filteredProvinces.set([]);
      this.filteredCommunes.set([]);
    }
  }

  /**
   * Filter communes by selected province
   */
  private onProvinceChange(provinceId: string) {
    if (provinceId) {
      const filtered = this.communes.filter(c => {
        return c.province?.id === provinceId;
      });
      this.filteredCommunes.set(filtered);
      // Reset dependent selection
      this.form.get('communeId')?.setValue('', { emitEvent: false });
    } else {
      this.filteredCommunes.set([]);
    }
  }

  loadInitiative(id: string, type: string) {
    this.loading = true;
    this.initiativeMutuelleService.getInitiativeMutuellById(id, type).subscribe({
      next: (data) => {
        this.initiative = data as InitiativeDetail;
        this.setupForm(type, data);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement. ' + (err.message || '');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  setupForm(type: string, data?: any) {
    switch (type) {
      case 'MUTUELLE':
        this.setupMutuelleForm(data);
        break;
      case 'FEDERATION':
        this.setupFederationForm(data);
        break;
      case 'UNION':
        this.setupUnionForm(data);
        break;
    }
  }

  setupMutuelleForm(data?: any) {
    const codeControl = this.isEditMode 
      ? [{ value: data?.code || '', disabled: true }, [Validators.required]]
      : [data?.code || '', [Validators.required]];

    this.form = this.formBuilder.group({
      code: codeControl,
      nom: [data?.nom || '', [Validators.required]],
      abbreviation: [data?.abbreviation || '', [Validators.required]],
      categorie: [data?.categorie || '', [Validators.required]],
      mail: [data?.mail || '', [Validators.required, Validators.email]],
      adresse: [data?.adresse || '', [Validators.required]],
      telephone: [data?.telephone || '', [Validators.required]],
      siteWeb: [data?.siteWeb || '', []],
      montantCotisation: [data?.montantCotisation || 0, [Validators.required, Validators.min(0)]],
      dureeObservationMois: [data?.dureeObservationMois || 0, [Validators.required, Validators.min(0)]],
      alerteNombreContact: [data?.alerteNombreContact || 0, []],
      alerteNombreMandatParPersonne: [data?.alerteNombreMandatParPersonne || 0, []],
      alerteDureePenaliteJours: [data?.alerteDureePenaliteJours || 0, []],
      regionId: [data?.region?.id || '', [Validators.required]],
      provinceId: [data?.province?.id || '', [Validators.required]],
      communeId: [data?.commune?.id || '', [Validators.required]],
      structureAccompagnementId: [data?.structureAccompagnement?.id || '', []]
    });

    // Setup watchers now that form is created
    this.setupFormWatchers();
  }

  setupFederationForm(data?: any) {
    this.form = this.formBuilder.group({
      nom: [data?.nom || '', [Validators.required]],
      sigle: [data?.sigle || '', []],
      adresse: [data?.adresse || '', []],
      siege: [data?.siege || '', []],
      telephone: [data?.telephone || '', []],
      email: [data?.email || '', [Validators.email]],
      dateCreation: [data?.dateCreation || '', []],
      description: [data?.description || '', []],
      nomPresident: [data?.nomPresident || '', []],
      prenomPresident: [data?.prenomPresident || '', []],
      telephonePresident: [data?.telephonePresident || '', []],
      isAgreed: [data?.isAgreed || false, []],
      numeroImmatriculation: [data?.numeroImmatriculation || '', []],
      numeroArrete: [data?.numeroArrete || '', []]
    });

    // Initialize isAgreed state
    const isAgreedInitial = data?.isAgreed || false;
    this.isAgreed.set(isAgreedInitial);
    
    // Set initial disabled state based on isAgreed
    if (!isAgreedInitial) {
      this.form.get('numeroImmatriculation')?.disable({ emitEvent: false });
      this.form.get('numeroArrete')?.disable({ emitEvent: false });
    }

    // Watch for isAgreed changes to enable/disable immatriculation and arrÃªtÃ© fields
    this.form.get('isAgreed')?.valueChanges.subscribe((isAgreed: boolean) => {
      const immatControl = this.form.get('numeroImmatriculation');
      const arreteControl = this.form.get('numeroArrete');
      
      if (isAgreed) {
        // Enable and set as required
        immatControl?.setValidators([Validators.required]);
        arreteControl?.setValidators([Validators.required]);
        immatControl?.enable({ emitEvent: false });
        arreteControl?.enable({ emitEvent: false });
        this.isAgreed.set(true);
      } else {
        // Disable and clear validators
        immatControl?.clearValidators();
        arreteControl?.clearValidators();
        immatControl?.disable({ emitEvent: false });
        arreteControl?.disable({ emitEvent: false });
        this.isAgreed.set(false);
      }
      
      // Update validity and trigger change detection
      immatControl?.updateValueAndValidity({ emitEvent: false });
      arreteControl?.updateValueAndValidity({ emitEvent: false });
      this.cdr.detectChanges();
    });
  }

  setupUnionForm(data?: any) {
    // Setup watchers will be called after form creation for UNION if regions/provinces exist
    this.form = this.formBuilder.group({
      intitule: [data?.intitule || '', [Validators.required]],
      abreviation: [data?.abreviation || '', []],
      regionId: [data?.region?.id || '', [Validators.required]],
      federationId: [data?.federation?.id || '', []],
      telephone: [data?.telephone || '', []],
      email: [data?.email || '', [Validators.email]],
      adresse: [data?.adresse || '', []],
      description: [data?.description || '', []],
      isAgreed: [data?.isAgreed || false, []],
      numeroImmatriculation: [data?.numeroImmatriculation || '', []],
      numeroArrete: [data?.numeroArrete || '', []]
    });

    // Initialize isAgreed state
    const isAgreedInitial = data?.isAgreed || false;
    this.isAgreed.set(isAgreedInitial);
    
    // Set initial disabled state based on isAgreed
    if (!isAgreedInitial) {
      this.form.get('numeroImmatriculation')?.disable({ emitEvent: false });
      this.form.get('numeroArrete')?.disable({ emitEvent: false });
    }

    // Watch for isAgreed changes to enable/disable immatriculation and arrÃªtÃ© fields
    this.form.get('isAgreed')?.valueChanges.subscribe((isAgreed: boolean) => {
      const immatControl = this.form.get('numeroImmatriculation');
      const arreteControl = this.form.get('numeroArrete');
      
      if (isAgreed) {
        // Enable and set as required
        immatControl?.setValidators([Validators.required]);
        arreteControl?.setValidators([Validators.required]);
        immatControl?.enable({ emitEvent: false });
        arreteControl?.enable({ emitEvent: false });
        this.isAgreed.set(true);
      } else {
        // Disable and clear validators
        immatControl?.clearValidators();
        arreteControl?.clearValidators();
        immatControl?.disable({ emitEvent: false });
        arreteControl?.disable({ emitEvent: false });
        this.isAgreed.set(false);
      }
      
      // Update validity and trigger change detection
      immatControl?.updateValueAndValidity({ emitEvent: false });
      arreteControl?.updateValueAndValidity({ emitEvent: false });
      this.cdr.detectChanges();
    });

    // Initialize isAgreed signal from form value
    this.isAgreed.set(this.form.get('isAgreed')?.value || false);
  }

  private showValidationErrors(): void {
    const fieldLabels: Record<string, string> = {
      code: 'Code',
      nom: 'Nom',
      abbreviation: 'AbrÃ©viation',
      categorie: 'CatÃ©gorie',
      mail: 'Email',
      adresse: 'Adresse',
      telephone: 'TÃ©lÃ©phone',
      montantCotisation: 'Montant Cotisation',
      dureeObservationMois: 'DurÃ©e Observation',
      regionId: 'RÃ©gion',
      provinceId: 'Province',
      communeId: 'Commune',
      structureAccompagnementId: 'Structure d\'accompagnement',
      intitule: 'IntitulÃ©',
      sigle: 'Sigle',
      email: 'Email',
      nomPresident: 'Nom du PrÃ©sident',
      prenomPresident: 'PrÃ©nom du PrÃ©sident',
      telephonePresident: 'TÃ©lÃ©phone du PrÃ©sident',
      numeroImmatriculation: 'NumÃ©ro Immatriculation',
      numeroArrete: 'NumÃ©ro ArrÃªtÃ©',
      federationId: 'FÃ©dÃ©ration',
      abreviation: 'AbrÃ©viation'
    };

    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      if (control && control.invalid) {
        const label = fieldLabels[key] || key;
        if (control.hasError('required')) {
          this.notificationService.error(`${label} est obligatoire`);
        } else if (control.hasError('email')) {
          this.notificationService.error(`${label} doit Ãªtre un email valide`);
        } else if (control.hasError('min')) {
          this.notificationService.error(`${label} doit Ãªtre supÃ©rieur ou Ã©gal Ã  0`);
        }
      }
    });
  }

  onSubmit() {
    // Mark all fields as touched to show validation errors
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });

    if (!this.form.valid || !this.initiativeType) {
      this.showValidationErrors();
      this.error = 'Veuillez remplir tous les champs obligatoires';
      return;
    }

    this.submitting = true;
    this.error = '';

    let payload = this.form.getRawValue();
    
    // Remove isAgreed field for UNION type - it's only for FEDERATION
    if (this.initiativeType === 'UNION') {
      const { isAgreed, ...payloadWithoutIsAgreed } = payload;
      payload = payloadWithoutIsAgreed;
    }
    
    const id = this.route.snapshot.paramMap.get('id');

    if (this.isEditMode && id) {
      // Update
      this.initiativeMutuelleService.updateInitiativeMutuelle(id, payload, this.initiativeType!).subscribe({
        next: () => {
          this.notificationService.success('Initiative mise Ã  jour avec succÃ¨s');
          this.router.navigate(['/initiatives-mutuelles', id], {
            queryParams: { type: this.initiativeType }
          });
          this.submitting = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.error = 'Erreur lors de la mise Ã  jour. ' + (err.message || '');
          this.notificationService.error(this.error);
          this.submitting = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      // Create
      this.initiativeMutuelleService.createInitiativeMutuelle(payload, this.initiativeType!).subscribe({
        next: (created: any) => {
          this.notificationService.success('Initiative crÃ©Ã©e avec succÃ¨s');
          this.router.navigate(['/initiatives-mutuelles', created.id], {
            queryParams: { type: this.initiativeType }
          });
          this.submitting = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.error = 'Erreur lors de la crÃ©ation. ' + (err.message || '');
          this.notificationService.error(this.error);
          this.submitting = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  goBack() {
    if (this.isEditMode && this.initiative) {
      this.router.navigate(['/initiatives-mutuelles', this.initiative.id], {
        queryParams: { type: this.initiativeType }
      });
    } else {
      this.router.navigate(['/initiatives-mutuelles']);
    }
  }

  getFormTitle(): string {
    if (!this.initiativeType) return '';
    const label = this.initiativeType === 'MUTUELLE' ? 'Initiative Mutuelle'
                : this.initiativeType === 'FEDERATION' ? 'FÃ©dÃ©ration'
                : 'Union';
    return this.isEditMode ? `Modifier ${label}` : `CrÃ©er ${label}`;
  }
}

