import { Component, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormArray } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import {
  DemandeAgrementPublicService,
  TypeMutuelle,
  TYPE_MUTUELLE_LABELS,
  TypeDocumentAgrement,
  TYPE_DOCUMENT_LABELS,
  DOCUMENTS_REQUIS,
  ACCEPTED_FILE_FORMATS,
  MAX_FILE_SIZE,
  ReferentielPublicService,
  Region,
  Province,
  Commune
} from '@mutuelle/core';

interface FileUpload {
  file: File | null;
  preview?: string;
  error?: string;
}

interface ConseilleMember {
  nom: string;
  prenom: string;
  telephone: string;
  fonction: string;
  casierFile: File | null;
  casierError?: string;
}

// Fonctions possibles pour le bureau
const FONCTIONS_BUREAU = [
  'Président',
  'Vice-Président',
  'Trésorier',
  'Secrétaire'
];

@Component({
  selector: 'app-accreditation',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, FormsModule],
  templateUrl: './accreditation.html',
  styleUrl: './accreditation.css',
})
export class Accreditation implements OnInit {
  private fb = inject(FormBuilder);
  private demandeService = inject(DemandeAgrementPublicService);
  private referentielService = inject(ReferentielPublicService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  // Signals
  loading = signal(false);
  submitting = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  demandeCode = signal<string | null>(null);
  selectedDemandType = signal<'mutuelle' | 'federation' | 'union'>('mutuelle');

  // Getter pour template
  get isSubmitting() {
    return this.submitting();
  }
  // Formulaire principal
  demandeForm!: FormGroup;

  // Listes de sélection
  regions: Region[] = [];
  federations: any[] = []; // Pour les unions
  allProvinces: Province[] = []; // Liste complète
  allCommunes: Commune[] = []; // Liste complète
  provinces: Province[] = []; // Liste filtrée
  communes: Commune[] = []; // Liste filtrée
  
  loadingRegions = false;

  // Types de mutuelles
  typesMutuelle = Object.entries(TYPE_MUTUELLE_LABELS).map(([value, label]) => ({
    value,
    label
  }));

  // Documents requis avec leurs labels
  documentsRequis = DOCUMENTS_REQUIS.map(type => ({
    type,
    label: TYPE_DOCUMENT_LABELS[type],
    file: null as File | null,
    error: ''
  }));

  // Membres du conseil
  conseilleMembers: ConseilleMember[] = [];
  // Membres de l'organe de contrÃ´le
  organeControlleMembers: ConseilleMember[] = [];
  fonctionsBureau = FONCTIONS_BUREAU;
  MAX_FILE_SIZE_MEMBER = 20 * 1024 * 1024; // 20 MB

  acceptedFormats = ACCEPTED_FILE_FORMATS;
  maxFileSize = MAX_FILE_SIZE;

  private readonly sectionOrderByDemandType: Record<'mutuelle' | 'federation' | 'union', string[]> = {
    mutuelle: ['general', 'localisation', 'settings', 'legal', 'council', 'control', 'documents'],
    federation: ['general', 'president', 'legal', 'council', 'control', 'documents'],
    union: ['general', 'legal', 'council', 'control', 'documents']
  };

  private readonly sectionTitlesByDemandType: Record<'mutuelle' | 'federation' | 'union', Record<string, string>> = {
    mutuelle: {
      general: 'Informations générales',
      localisation: 'Localisation',
      settings: 'Paramètres financiers et opérationnels',
      legal: 'Informations légales',
      council: 'Membres du Conseil d\'Administration',
      control: 'Membres de l\'Organe de Contrôle',
      documents: 'Documents requis'
    },
    federation: {
      general: 'Informations générales',
      president: 'Informations du Président',
      legal: 'Informations légales',
      council: 'Membres du Conseil d\'Administration',
      control: 'Membres de l\'Organe de Contrôle',
      documents: 'Documents requis'
    },
    union: {
      general: 'Informations générales',
      legal: 'Informations légales',
      council: 'Membres du Conseil d\'Administration',
      control: 'Membres de l\'Organe de Contrôle',
      documents: 'Documents requis'
    }
  };

  getSectionHeading(sectionKey: string): string {
    const sectionNumber = this.getSectionNumber(sectionKey);
    const sectionTitle = this.getSectionTitle(sectionKey);

    return sectionNumber > 0 && sectionTitle ? `${sectionNumber}. ${sectionTitle}` : sectionTitle;
  }

  private getSectionNumber(sectionKey: string): number {
    const currentOrder = this.sectionOrderByDemandType[this.selectedDemandType()];
    const index = currentOrder.indexOf(sectionKey);

    return index >= 0 ? index + 1 : 0;
  }

  private getSectionTitle(sectionKey: string): string {
    const titles = this.sectionTitlesByDemandType[this.selectedDemandType()];
    return titles[sectionKey] ?? '';
  }

  ngOnInit() {
    this.initForm();
    this.updateValidators(this.selectedDemandType());
    this.loadRegions();
    this.loadFederations();
  }

  initForm() {
    this.demandeForm = this.fb.group({
      // Champs MUTUELLE
      mutuellNom: ['', Validators.maxLength(200)],
      mutuelleAbbreviation: ['', Validators.maxLength(50)],
      mutuelleEmailContact: ['', [Validators.email, Validators.maxLength(100)]],
      mutuelleAdresse: [''],
      mutuelleTelephone: ['', Validators.maxLength(20)],
      mutuelleType: [''],
      mutuelleRegionId: [''],
      mutuelleProvinceId: [{ value: '', disabled: true }],
      mutuelleCommuneId: [{ value: '', disabled: true }],
      mutuelleMontantCotisation: ['', [Validators.min(0)]],
      mutuelleDureeObservationMois: ['', Validators.min(1)],
      mutuelleAlerteNombreContact: ['', Validators.min(1)],
      mutuelleAlerteMandatParPersonne: ['', Validators.min(1)],
      mutuelleAlertePenaliteJours: ['', Validators.min(1)],
      mutuelleAlertes: [false],
      mutuelleNumeroArrete: [''],
      mutuelleNumeroArticle: [''],
      mutuelleDateSignature: [''],

      // Champs FéDéRATION
      federationNom: ['', Validators.maxLength(255)],
      federationSigle: ['', [Validators.maxLength(50)]],
      federationEmail: ['', [Validators.email, Validators.maxLength(100)]],
      federationAdresse: [''],
      federationSiege: [''],
      federationTelephone: ['', Validators.maxLength(20)],
      federationNomPresident: [''],
      federationPrenomPresident: [''],
      federationTelephonePresident: ['', Validators.maxLength(20)],
      federationDescription: [''],
      federationNumeroArrete: [''],
      federationNumeroArticle: [''],
      federationDateSignature: [''],

      // Champs UNION
      unionIntitule: ['', Validators.maxLength(255)],
      unionAbreviation: ['', [Validators.maxLength(50)]],
      unionRegionId: [''],
      unionFederationId: [''],
      unionTelephone: ['', Validators.maxLength(20)],
      unionEmail: ['', [Validators.email, Validators.maxLength(100)]],
      unionAdresse: [''],
      unionDescription: [''],
      unionNumeroArrete: [''],
      unionNumeroArticle: [''],
      unionDateSignature: [''],

      // Champs COMMUNS
      declarationHonneur: [false, Validators.requiredTrue]
    });

    // Listeners pour les changements de région (MUTUELLE)
    this.demandeForm.get('mutuelleRegionId')?.valueChanges.subscribe(regionId => {
      this.filterProvinces(regionId);
      this.demandeForm.patchValue({ mutuelleProvinceId: '', mutuelleCommuneId: '' }, { emitEvent: false });
      this.demandeForm.get('mutuelleProvinceId')?.[regionId ? 'enable' : 'disable']();
    });

    this.demandeForm.get('mutuelleProvinceId')?.valueChanges.subscribe(provinceId => {
      this.filterCommunes(provinceId);
      this.demandeForm.patchValue({ mutuelleCommuneId: '' }, { emitEvent: false });
      this.demandeForm.get('mutuelleCommuneId')?.[provinceId ? 'enable' : 'disable']();
    });
  }

  changeDemandType(type: 'mutuelle' | 'federation' | 'union') {
    this.selectedDemandType.set(type);
    // Réinitialiser et appliquer les validateurs appropriés
    this.demandeForm.reset();
    this.initForm();
    this.updateValidators(type);
  }

  updateValidators(type: 'mutuelle' | 'federation' | 'union') {
    // Réinitialiser tous les validateurs conditionnels
    const allFields = {
      // Mutuelle
      mutuelleNumeroArrete: this.demandeForm.get('mutuelleNumeroArrete'),
      mutuelleNumeroArticle: this.demandeForm.get('mutuelleNumeroArticle'),
      mutuelleDateSignature: this.demandeForm.get('mutuelleDateSignature'),
      
      // Federation
      federationNumeroArrete: this.demandeForm.get('federationNumeroArrete'),
      federationNumeroArticle: this.demandeForm.get('federationNumeroArticle'),
      federationDateSignature: this.demandeForm.get('federationDateSignature'),
      
      // Union
      unionNumeroArrete: this.demandeForm.get('unionNumeroArrete'),
      unionNumeroArticle: this.demandeForm.get('unionNumeroArticle'),
      unionDateSignature: this.demandeForm.get('unionDateSignature'),
    };

    // Appliquer les validateurs selon le type
    switch (type) {
      case 'mutuelle':
        allFields.mutuelleNumeroArrete?.setValidators([Validators.required]);
        allFields.mutuelleNumeroArticle?.setValidators([Validators.required]);
        allFields.mutuelleDateSignature?.setValidators([Validators.required]);
        
        allFields.federationNumeroArrete?.setValidators([]);
        allFields.federationNumeroArticle?.setValidators([]);
        allFields.federationDateSignature?.setValidators([]);
        
        allFields.unionNumeroArrete?.setValidators([]);
        allFields.unionNumeroArticle?.setValidators([]);
        allFields.unionDateSignature?.setValidators([]);
        break;
        
      case 'federation':
        allFields.mutuelleNumeroArrete?.setValidators([]);
        allFields.mutuelleNumeroArticle?.setValidators([]);
        allFields.mutuelleDateSignature?.setValidators([]);
        
        allFields.federationNumeroArrete?.setValidators([Validators.required]);
        allFields.federationNumeroArticle?.setValidators([Validators.required]);
        allFields.federationDateSignature?.setValidators([Validators.required]);
        
        allFields.unionNumeroArrete?.setValidators([]);
        allFields.unionNumeroArticle?.setValidators([]);
        allFields.unionDateSignature?.setValidators([]);
        break;
        
      case 'union':
        allFields.mutuelleNumeroArrete?.setValidators([]);
        allFields.mutuelleNumeroArticle?.setValidators([]);
        allFields.mutuelleDateSignature?.setValidators([]);
        
        allFields.federationNumeroArrete?.setValidators([]);
        allFields.federationNumeroArticle?.setValidators([]);
        allFields.federationDateSignature?.setValidators([]);
        
        allFields.unionNumeroArrete?.setValidators([Validators.required]);
        allFields.unionNumeroArticle?.setValidators([Validators.required]);
        allFields.unionDateSignature?.setValidators([Validators.required]);
        break;
    }

    // Mettre Ã  jour la validité de tous les champs
    Object.values(allFields).forEach(control => {
      if (control) {
        control.updateValueAndValidity({ emitEvent: false });
      }
    });
    
    // Mettre Ã  jour la validité du formulaire
    this.demandeForm.updateValueAndValidity();
  }

  loadRegions() {
    this.loadingRegions = true;
    this.referentielService.getAllRegions().subscribe({
      next: (response) => {
        if (response.success) {
          this.regions = (response.data || []).sort((a, b) => a.nom.localeCompare(b.nom));
        }
        this.loadingRegions = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingRegions = false;
        this.cdr.detectChanges();
      }
    });

    // Charger toutes les provinces
    this.referentielService.getAllProvinces().subscribe({
      next: (response) => {
        if (response.success) {
          this.allProvinces = (response.data || []).sort((a, b) => a.nom.localeCompare(b.nom));
        } else {
        }
      },
      error: (err: any) => {
        console.error('ðŸ“Š Détails erreur:', {
          status: err.status,
          statusText: err.statusText,
          message: err.message,
          error: err.error
        });
      }
    });

    // Charger toutes les communes
    this.referentielService.getAllCommunes().subscribe({
      next: (response) => {
        if (response.success) {
          this.allCommunes = (response.data || []).sort((a, b) => a.nom.localeCompare(b.nom));
        } else {
        }
      },
      error: (err: any) => {
        console.error('ðŸ“Š Détails erreur:', {
          status: err.status,
          statusText: err.statusText,
          message: err.message,
          error: err.error
        });
      }
    });
  }

  filterProvinces(regionId: string) {
    if (!regionId) {
      this.provinces = [];
      return;
    }
    // Filtrer avec province.region?.id pour accéder Ã  l'objet région imbriqué
    this.provinces = this.allProvinces.filter(p => p.region?.id === regionId);
    this.cdr.detectChanges();
  }

  filterCommunes(provinceId: string) {
    if (!provinceId) {
      this.communes = [];
      return;
    }
    // Filtrer avec commune.province?.id pour accéder Ã  l'objet province imbriqué
    this.communes = this.allCommunes.filter(c => c.province?.id === provinceId);
    this.cdr.detectChanges();
  }

  loadFederations() {
    this.referentielService.getAllFederations().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.federations = (response.data || []).sort((a: any, b: any) => a.nom.localeCompare(b.nom));
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
      }
    });
  }

  onFileSelect(event: Event, documentIndex: number) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Valider la taille
      if (file.size > this.maxFileSize) {
        this.documentsRequis[documentIndex].error = `Le fichier ne doit pas dépasser ${this.maxFileSize / (1024 * 1024)} MB`;
        this.documentsRequis[documentIndex].file = null;
        return;
      }

      // Valider le format
      const extension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!this.acceptedFormats.includes(extension)) {
        this.documentsRequis[documentIndex].error = 'Format de fichier non accepté';
        this.documentsRequis[documentIndex].file = null;
        return;
      }

      this.documentsRequis[documentIndex].file = file;
      this.documentsRequis[documentIndex].error = '';
    }
  }

  removeFile(documentIndex: number) {
    this.documentsRequis[documentIndex].file = null;
    this.documentsRequis[documentIndex].error = '';
  }

  validateDocuments(): boolean {
    let allValid = true;
    
    this.documentsRequis.forEach((doc, index) => {
      if (!doc.file) {
        doc.error = 'Ce document est obligatoire';
        allValid = false;
      }
    });

    return allValid;
  }

  allDocumentsUploaded(): boolean {
    return this.documentsRequis.every(doc => doc.file !== null);
  }

  // MéTHODES POUR LES MEMBRES DU CONSEIL

  addMember(): void {
    if (this.conseilleMembers.length === 0 || this.isMemberFormValid(this.conseilleMembers.length - 1)) {
      this.conseilleMembers.push({
        nom: '',
        prenom: '',
        telephone: '',
        fonction: '',
        casierFile: null,
        casierError: ''
      });
      this.cdr.detectChanges();
    } else {
      this.errorMessage.set('Veuillez compléter le membre précédent avant d\'en ajouter un nouveau');
    }
  }

  removeMember(index: number): void {
    this.conseilleMembers.splice(index, 1);
    this.cdr.detectChanges();
  }

  onMemberFileSelect(event: Event, memberIndex: number): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Valider la taille
      if (file.size > this.MAX_FILE_SIZE_MEMBER) {
        this.conseilleMembers[memberIndex].casierError = `Le fichier ne doit pas dépasser ${this.MAX_FILE_SIZE_MEMBER / (1024 * 1024)} MB`;
        this.conseilleMembers[memberIndex].casierFile = null;
        this.cdr.detectChanges();
        return;
      }

      // Valider le format (PDF et images)
      const extension = '.' + file.name.split('.').pop()?.toLowerCase();
      const acceptedFormats = ['.pdf', '.jpg', '.jpeg', '.png'];
      if (!acceptedFormats.includes(extension)) {
        this.conseilleMembers[memberIndex].casierError = 'Format de fichier non accepté (PDF, JPG, PNG)';
        this.conseilleMembers[memberIndex].casierFile = null;
        this.cdr.detectChanges();
        return;
      }

      this.conseilleMembers[memberIndex].casierFile = file;
      this.conseilleMembers[memberIndex].casierError = '';
      this.cdr.detectChanges();
    }
  }

  removeMemberFile(memberIndex: number): void {
    this.conseilleMembers[memberIndex].casierFile = null;
    this.conseilleMembers[memberIndex].casierError = '';
    this.cdr.detectChanges();
  }

  isMemberFormValid(index: number): boolean {
    const member = this.conseilleMembers[index];
    return !!(member.nom && member.prenom && member.telephone && member.fonction);
  }

  validateMembers(): boolean {
    // Au moins un membre du conseil requis
    if (this.conseilleMembers.length === 0) {
      this.errorMessage.set('Vous devez ajouter au moins un membre du conseil');
      return false;
    }

    // Tous les membres du conseil doivent Ãªtre complets
    for (let i = 0; i < this.conseilleMembers.length; i++) {
      const member = this.conseilleMembers[i];
      
      if (!member.nom || !member.prenom || !member.telephone || !member.fonction) {
        this.errorMessage.set(`Veuillez compléter tous les champs du membre du conseil ${i + 1}`);
        return false;
      }

      if (!member.casierFile) {
        this.errorMessage.set(`Veuillez fournir le casier judiciaire du membre du conseil ${i + 1}`);
        return false;
      }
    }

    // Au moins un membre de l'organe de contrÃ´le requis (OBLIGATOIRE)
    if (this.organeControlleMembers.length === 0) {
      this.errorMessage.set('Vous devez ajouter au moins un membre de l\'organe de contrÃ´le');
      return false;
    }

    // Valider tous les membres de l'organe de contrÃ´le
    if (!this.validateOrganeMembers()) {
      return false;
    }

    return true;
  }

  hasMembersAdded(): boolean {
    return this.conseilleMembers.length > 0;
  }

  // MéTHODES POUR LES MEMBRES DE L'ORGANE DE CONTRÃ”LE

  addOrganeMember(): void {
    if (this.organeControlleMembers.length === 0 || this.isOrganeMemberFormValid(this.organeControlleMembers.length - 1)) {
      this.organeControlleMembers.push({
        nom: '',
        prenom: '',
        telephone: '',
        fonction: '',
        casierFile: null,
        casierError: ''
      });
      this.cdr.detectChanges();
    } else {
      this.errorMessage.set('Veuillez compléter le membre précédent avant d\'en ajouter un nouveau');
    }
  }

  removeOrganeMember(index: number): void {
    this.organeControlleMembers.splice(index, 1);
    this.cdr.detectChanges();
  }

  onOrganeFileSelect(event: Event, memberIndex: number): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Valider la taille
      if (file.size > this.MAX_FILE_SIZE_MEMBER) {
        this.organeControlleMembers[memberIndex].casierError = `Le fichier ne doit pas dépasser ${this.MAX_FILE_SIZE_MEMBER / (1024 * 1024)} MB`;
        this.organeControlleMembers[memberIndex].casierFile = null;
        this.cdr.detectChanges();
        return;
      }

      // Valider le format (PDF et images)
      const extension = '.' + file.name.split('.').pop()?.toLowerCase();
      const acceptedFormats = ['.pdf', '.jpg', '.jpeg', '.png'];
      if (!acceptedFormats.includes(extension)) {
        this.organeControlleMembers[memberIndex].casierError = 'Format de fichier non accepté (PDF, JPG, PNG)';
        this.organeControlleMembers[memberIndex].casierFile = null;
        this.cdr.detectChanges();
        return;
      }

      this.organeControlleMembers[memberIndex].casierFile = file;
      this.organeControlleMembers[memberIndex].casierError = '';
      this.cdr.detectChanges();
    }
  }

  removeOrganeMemberFile(memberIndex: number): void {
    this.organeControlleMembers[memberIndex].casierFile = null;
    this.organeControlleMembers[memberIndex].casierError = '';
    this.cdr.detectChanges();
  }

  isOrganeMemberFormValid(index: number): boolean {
    const member = this.organeControlleMembers[index];
    return !!(member.nom && member.prenom && member.telephone && member.fonction);
  }

  validateOrganeMembers(): boolean {
    // Au moins un membre requis si des membres de l'organe ont été ajoutés
    if (this.organeControlleMembers.length > 0) {
      // Tous les membres doivent Ãªtre complets
      for (let i = 0; i < this.organeControlleMembers.length; i++) {
        const member = this.organeControlleMembers[i];
        
        if (!member.nom || !member.prenom || !member.telephone || !member.fonction) {
          this.errorMessage.set(`Veuillez compléter tous les champs du membre de l'organe ${i + 1}`);
          return false;
        }

        // Upload du casier obligatoire sauf si mutuelle
        if (this.selectedDemandType() !== 'mutuelle' && !member.casierFile) {
          this.errorMessage.set(`Veuillez fournir le casier judiciaire du membre de l'organe ${i + 1}`);
          return false;
        }
      }
    }

    return true;
  }

  hasOrganeMembers(): boolean {
    return this.organeControlleMembers.length > 0;
  }

  getInvalidFields(): string[] {
    const invalid: string[] = [];
    Object.keys(this.demandeForm.controls).forEach(key => {
      if (this.demandeForm.get(key)?.invalid) {
        invalid.push(key);
      }
    });
    return invalid;
  }

  onSubmit() {
    // Marquer tous les champs comme touchés pour afficher les erreurs
    Object.keys(this.demandeForm.controls).forEach(key => {
      this.demandeForm.get(key)?.markAsTouched();
    });

    // Valider le formulaire
    if (this.demandeForm.invalid) {
      this.errorMessage.set('Veuillez remplir tous les champs obligatoires');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Valider les documents
    if (!this.validateDocuments()) {
      this.errorMessage.set('Veuillez fournir tous les documents requis');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Valider les membres du conseil
    if (!this.validateMembers()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set('');
    this.cdr.detectChanges();

    // Construire le payload selon le type de demande
    const demandType = this.selectedDemandType();
    let payload: any;

    switch (demandType) {
      case 'mutuelle':
        payload = {
          nom: this.demandeForm.get('mutuellNom')?.value,
          abbreviation: this.demandeForm.get('mutuelleAbbreviation')?.value,
          emailContact: this.demandeForm.get('mutuelleEmailContact')?.value,
          adresse: this.demandeForm.get('mutuelleAdresse')?.value,
          telephone: this.demandeForm.get('mutuelleTelephone')?.value,
          type: this.demandeForm.get('mutuelleType')?.value,
          regionId: this.demandeForm.get('mutuelleRegionId')?.value,
          provinceId: this.demandeForm.get('mutuelleProvinceId')?.value,
          communeId: this.demandeForm.get('mutuelleCommuneId')?.value,
          montantCotisation: this.demandeForm.get('mutuelleMontantCotisation')?.value,
          dureeObservationMois: this.demandeForm.get('mutuelleDureeObservationMois')?.value,
          alerteNombreContact: this.demandeForm.get('mutuelleAlerteNombreContact')?.value,
          alerteNombreMandatParPersonne: this.demandeForm.get('mutuelleAlerteMandatParPersonne')?.value,
          alerteDureePenaliteJours: this.demandeForm.get('mutuelleAlertePenaliteJours')?.value,
          alertes: this.demandeForm.get('mutuelleAlertes')?.value,
          numeroArrete: this.demandeForm.get('mutuelleNumeroArrete')?.value,
          numeroArticle: this.demandeForm.get('mutuelleNumeroArticle')?.value,
          dateSignature: this.demandeForm.get('mutuelleDateSignature')?.value
        };
        break;
      case 'federation':
        payload = {
          nom: this.demandeForm.get('federationNom')?.value,
          sigle: this.demandeForm.get('federationSigle')?.value,
          email: this.demandeForm.get('federationEmail')?.value,
          adresse: this.demandeForm.get('federationAdresse')?.value,
          siege: this.demandeForm.get('federationSiege')?.value,
          telephone: this.demandeForm.get('federationTelephone')?.value,
          nomPresident: this.demandeForm.get('federationNomPresident')?.value,
          prenomPresident: this.demandeForm.get('federationPrenomPresident')?.value,
          telephonePresident: this.demandeForm.get('federationTelephonePresident')?.value,
          description: this.demandeForm.get('federationDescription')?.value,
          numeroArrete: this.demandeForm.get('federationNumeroArrete')?.value,
          numeroArticle: this.demandeForm.get('federationNumeroArticle')?.value,
          dateSignature: this.demandeForm.get('federationDateSignature')?.value
        };
        break;
      case 'union':
        payload = {
          intitule: this.demandeForm.get('unionIntitule')?.value,
          abreviation: this.demandeForm.get('unionAbreviation')?.value,
          regionId: this.demandeForm.get('unionRegionId')?.value,
          federationId: this.demandeForm.get('unionFederationId')?.value,
          telephone: this.demandeForm.get('unionTelephone')?.value,
          email: this.demandeForm.get('unionEmail')?.value,
          adresse: this.demandeForm.get('unionAdresse')?.value,
          description: this.demandeForm.get('unionDescription')?.value,
          numeroArrete: this.demandeForm.get('unionNumeroArrete')?.value,
          numeroArticle: this.demandeForm.get('unionNumeroArticle')?.value,
          dateSignature: this.demandeForm.get('unionDateSignature')?.value
        };
        break;
    }


    // Créer la demande selon le type
    this.crierDemande(demandType, payload);
  }

  private extractErrorMessages(errorResponse: any): string {
    // Si le serveur retourne des erreurs détaillées par champ
    if (errorResponse?.errors && typeof errorResponse.errors === 'object') {
      const errorMessages = Object.values(errorResponse.errors) as string[];
      return errorMessages.join('\n');
    }
    // Sinon, retourner le message général
    return errorResponse?.message || 'Erreur lors de la création de la demande';
  }

  private crierDemande(type: 'mutuelle' | 'federation' | 'union', payload: any) {
    let endpoint: Observable<any>;

    switch (type) {
      case 'mutuelle':
        endpoint = this.demandeService.creerDemande(payload);
        break;
      case 'federation':
        endpoint = (this.demandeService as any).creerDemandeFederation(payload);
        break;
      case 'union':
        endpoint = (this.demandeService as any).creerDemandeUnion(payload);
        break;
    }

    endpoint.subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          const demandeId = response.data.id;
          const code = response.data.code;
          
          
          // Uploader les documents un par un
          this.uploaderDocumentsSequentiellement(type, demandeId, code);
        } else {
          const errorMsg = this.extractErrorMessages(response);
          this.errorMessage.set(errorMsg);
          this.submitting.set(false);
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => {
        const errorMsg = this.extractErrorMessages(err.error);
        this.errorMessage.set(errorMsg);
        this.submitting.set(false);
        this.cdr.detectChanges();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  private uploaderDocumentsSequentiellement(type: 'mutuelle' | 'federation' | 'union', demandeId: string, code: string) {
    const documentsAUploader = this.documentsRequis.filter(d => d.file !== null);
    let uploadIndex = 0;

    const uploadNext = () => {
      if (uploadIndex >= documentsAUploader.length) {
        // Tous les documents ont été uploadés avec succès
        // Passer Ã  l'upload des membres du conseil
        this.uploaderMembresSequentiellement(type, demandeId, code);
        return;
      }

      const doc = documentsAUploader[uploadIndex];

      let uploadEndpoint: Observable<any>;

      switch (type) {
        case 'mutuelle':
          uploadEndpoint = this.demandeService.uploadDocument(demandeId, doc.type, doc.file!);
          break;
        case 'federation':
          uploadEndpoint = (this.demandeService as any).uploadDocumentFederation(demandeId, doc.type, doc.file!);
          break;
        case 'union':
          uploadEndpoint = (this.demandeService as any).uploadDocumentUnion(demandeId, doc.type, doc.file!);
          break;
      }

      uploadEndpoint.subscribe({
        next: (response: any) => {
          if (response.success) {
            uploadIndex++;
            uploadNext(); // Uploader le prochain
          } else {
            const errorMsg = this.extractErrorMessages(response);
            this.errorMessage.set(errorMsg);
            this.submitting.set(false);
            this.cdr.detectChanges();
          }
        },
        error: (err: any) => {
          const errorMsg = this.extractErrorMessages(err.error);
          this.errorMessage.set(errorMsg);
          this.submitting.set(false);
          this.cdr.detectChanges();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    };

    uploadNext(); // Démarrer l'upload du premier document
  }

  private uploaderMembresSequentiellement(type: 'mutuelle' | 'federation' | 'union', demandeId: string, code: string) {
    let memberIndex = 0;
    let organeIndex = 0;

    const uploadNextMember = () => {
      if (memberIndex >= this.conseilleMembers.length) {
        // Tous les membres du conseil ont été uploadés, passer aux membres de l'organe
        uploadNextOrganeMember();
        return;
      }

      const member = this.conseilleMembers[memberIndex];

      // Créer FormData pour l'upload du membre du conseil
      const formData = new FormData();
      formData.append('nom', member.nom);
      formData.append('prenom', member.prenom);
      formData.append('telephone', member.telephone);
      formData.append('fonction', member.fonction);
      formData.append('estAuConseilAdministration', 'true');
      formData.append('cassierFile', member.casierFile!);

      // Déterminer le bon endpoint
      let uploadEndpoint: Observable<any>;
      
      switch (type) {
        case 'mutuelle':
          // Pour une vraie implémentation, il faudrait ajouter cette méthode au service
          uploadEndpoint = this.demandeService.uploadMember(demandeId, formData);
          break;
        case 'federation':
          uploadEndpoint = (this.demandeService as any).uploadMemberFederation(demandeId, formData);
          break;
        case 'union':
          uploadEndpoint = (this.demandeService as any).uploadMemberUnion(demandeId, formData);
          break;
      }

      uploadEndpoint.subscribe({
        next: (response: any) => {
          if (response.success) {
            memberIndex++;
            uploadNextMember(); // Uploader le prochain
          } else {
            const errorMsg = this.extractErrorMessages(response);
            this.errorMessage.set(errorMsg);
            this.submitting.set(false);
            this.cdr.detectChanges();
          }
        },
        error: (err: any) => {
          const errorMsg = this.extractErrorMessages(err.error);
          this.errorMessage.set(errorMsg);
          this.submitting.set(false);
          this.cdr.detectChanges();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    };

    const uploadNextOrganeMember = () => {
      if (organeIndex >= this.organeControlleMembers.length) {
        // Tous les membres de l'organe ont été uploadés avec succès
        this.successMessage.set(`Demande soumise avec succès !`);
        this.demandeCode.set(code);
        this.submitting.set(false);
        this.cdr.detectChanges();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Recharger la page après 3 secondes
        setTimeout(() => {
          location.reload();
        }, 3000);
        
        return;
      }

      const member = this.organeControlleMembers[organeIndex];

      // Créer FormData pour l'upload du membre de l'organe
      const formData = new FormData();
      formData.append('nom', member.nom);
      formData.append('prenom', member.prenom);
      formData.append('telephone', member.telephone);
      formData.append('fonction', member.fonction);
      formData.append('estAuConseilAdministration', 'false');
      
      // Pour fédération/union: ajouter le casier judiciaire
      // Pour mutuelle: ne pas ajouter (fichier optionnel)
      if (type !== 'mutuelle' && member.casierFile) {
        formData.append('cassierFile', member.casierFile);
      } else if (type === 'mutuelle' && member.casierFile) {
        // MÃªme pour mutuelle, si un fichier est fourni, l'ajouter
        formData.append('cassierFile', member.casierFile);
      }

      // Déterminer le bon endpoint pour l'organe (MÃŠME endpoint que conseil, avec flag estAuConseilAdministration)
      let uploadEndpoint: Observable<any>;
      
      switch (type) {
        case 'mutuelle':
          uploadEndpoint = this.demandeService.uploadMember(demandeId, formData);
          break;
        case 'federation':
          uploadEndpoint = (this.demandeService as any).uploadMemberFederation(demandeId, formData);
          break;
        case 'union':
          uploadEndpoint = (this.demandeService as any).uploadMemberUnion(demandeId, formData);
          break;
      }

      uploadEndpoint.subscribe({
        next: (response: any) => {
          if (response.success) {
            organeIndex++;
            uploadNextOrganeMember(); // Uploader le prochain
          } else {
            const errorMsg = this.extractErrorMessages(response);
            this.errorMessage.set(errorMsg);
            this.submitting.set(false);
            this.cdr.detectChanges();
          }
        },
        error: (err: any) => {
          const errorMsg = this.extractErrorMessages(err.error);
          this.errorMessage.set(errorMsg);
          this.submitting.set(false);
          this.cdr.detectChanges();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    };

    uploadNextMember(); // Démarrer l'upload du premier membre du conseil
  }

  getDocumentFieldName(type: TypeDocumentAgrement): string {
    // Convertir le type enum en nom de champ pour le backend
    const mapping: Record<TypeDocumentAgrement, string> = {
      [TypeDocumentAgrement.DEMANDE_AGREMENT]: 'demandeAgrement',
      [TypeDocumentAgrement.PROCES_VERBAL_AG]: 'procesVerbalAG',
      [TypeDocumentAgrement.CASIER_JUDICIAIRE]: 'casierJudiciaire',
      [TypeDocumentAgrement.RAPPORT_FAISABILITE]: 'rapportFaisabilite',
      [TypeDocumentAgrement.STATUTS_MUTUELLE]: 'statutsMutuelle',
      [TypeDocumentAgrement.REGLEMENT_INTERIEUR]: 'reglementInterieur'
    };
    return mapping[type];
  }

  getFieldError(fieldName: string): string | null {
    const field = this.demandeForm.get(fieldName);
    if (field && field.invalid && field.touched) {
      if (field.errors?.['required']) return 'Ce champ est requis';
      if (field.errors?.['email']) return 'Email invalide';
      if (field.errors?.['min']) return `Valeur minimale: ${field.errors?.['min'].min}`;
      if (field.errors?.['maxLength']) return `Maximum ${field.errors?.['maxLength'].requiredLength} caractères`;
    }
    return null;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  copyCode(): void {
    const code = this.demandeCode();
    if (code) {
      navigator.clipboard.writeText(code).then(() => {
        alert('Code copié dans le presse-papiers !');
      });
    }
  }
}

