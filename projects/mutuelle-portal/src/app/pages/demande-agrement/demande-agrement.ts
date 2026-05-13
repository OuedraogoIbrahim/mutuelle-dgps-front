import { Component, OnInit, inject, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { SanitizePipe } from '../../pipes/sanitize.pipe';
import {
  DemandeAgrementMutuelleService,
  TypeDocumentAgrement,
  TYPE_DOCUMENT_LABELS,
  DOCUMENTS_REQUIS_MUTUELLE,
  ACCEPTED_FILE_FORMATS,
  MAX_FILE_SIZE,
  AuthService
} from '@mutuelle/core';

interface ConseilleMember {
  nom: string;
  prenom: string;
  telephone: string;
  fonction: string;
  casierFile: File | null;
  casierError?: string;
  estAuConseilAdministration: boolean; // true = Conseil, false = Organe
}

// Fonctions possibles pour le bureau
const FONCTIONS_BUREAU = [
  'PrÃ©sident',
  'Vice-PrÃ©sident',
  'TrÃ©sorier',
  'SecrÃ©taire'
];

@Component({
  selector: 'app-demande-agrement',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, SanitizePipe],
  templateUrl: './demande-agrement.html',
  styleUrls: ['./demande-agrement.css']
})
export class DemandeAgrementComponent implements OnInit {
  private fb = inject(FormBuilder);
  private demandeService = inject(DemandeAgrementMutuelleService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private http = inject(HttpClient);

  // FormGroup vide pour Ã©viter le rechargement de page
  demandeForm!: FormGroup;

  // Signals
  loading = signal(false);
  submitting = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  fieldErrors = signal<Record<string, string>>({});
  demandeCode = signal<string | null>(null);
  demandeExistante = signal<any>(null);
  
  // Filtered membres du bureau pour affichage
  membresBureauConseil = computed(() => {
    const demande = this.demandeExistante();
    return (demande?.membresBureau || []).filter((m: any) => m.appartientConseilAdministration !== false);
  });

  membresBureauOrgane = computed(() => {
    const demande = this.demandeExistante();
    return (demande?.membresBureau || []).filter((m: any) => m.appartientConseilAdministration === false);
  });

  raison = signal<string | null>(null); // "est_agree" ou "demande_existante"
  showForm = signal(false);
  showPreviewModal = signal(false);
  previewUrl = signal<string>('');
  previewFileName = signal<string>('');

  // Getter pour template
  get isSubmitting() {
    return this.submitting();
  }

  Object = Object; // Pour accÃ©der Ã  Object.keys dans le template

  // Documents requis avec leurs labels
  documentsRequis = DOCUMENTS_REQUIS_MUTUELLE.map(type => ({
    type,
    label: TYPE_DOCUMENT_LABELS[type],
    file: null as File | null,
    error: ''
  }));

  acceptedFormats = ACCEPTED_FILE_FORMATS;
  maxFileSize = MAX_FILE_SIZE;

  // Membres du conseil et de l'organe
  conseilleMembers: ConseilleMember[] = [];
  organeMembers: ConseilleMember[] = [];
  fonctionsBureau = FONCTIONS_BUREAU;
  MAX_FILE_SIZE_MEMBER = 20 * 1024 * 1024;

  // Info mutuelle connectÃ©e
  mutuelleNom: string | undefined;
  mutuelleCode: string | undefined;
  mutuelleEmail: string | undefined;
  mutuelleTelephone: string | undefined;

  ngOnInit() {
    this.demandeForm = this.fb.group({
      declarationHonneur: [false, Validators.requiredTrue],
      numeroArrete: ['', Validators.required],
      numeroArticle: ['', Validators.required],
      dateSignature: ['', Validators.required]
    });
    this.loadMutuelleInfo();
    this.loadDemandeExistante();
  }

  loadDemandeExistante() {
    this.loading.set(true);
    this.demandeService.getMaDemande().subscribe({
      next: (response) => {
        
        // CAS 1: Demande existante avec donnÃ©es complÃ¨tes
        if (response?.data) {
          this.raison.set('demande_existante');
          this.demandeExistante.set(response.data);
          this.showForm.set(false);
        }
        // CAS 2: Mutuelle agrÃ©Ã©e sans demande
        else if (response?.raison === 'est_agree') {
          this.raison.set('est_agree');
          this.errorMessage.set(response?.message || '');
          this.demandeExistante.set(null);
          this.showForm.set(false);
        }
        // CAS 3: Aucune demande d'agrement
        else if (response?.raison === 'aucune_demande') {
          this.raison.set('aucune_demande');
          this.demandeExistante.set(null);
          this.showForm.set(true);
        }
        // CAS 4: Erreur serveur
        else if (response && !response.success) {
          this.errorMessage.set(response?.message || 'Erreur lors du chargement de la demande');
          this.showForm.set(true);
        }
        // Par dÃ©faut: pas de demande, afficher le formulaire
        else {
          this.raison.set(null);
          this.showForm.set(true);
        }
        
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage.set('Erreur lors du chargement de la demande. Veuillez rÃ©essayer.');
        this.showForm.set(true);
        this.loading.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  loadMutuelleInfo() {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.mutuelleNom = user.mutuelleName || user.mutuellNom;
      this.mutuelleCode = user.mutuelleCode;
      this.mutuelleEmail = user.email;
      this.mutuelleTelephone = user.telephone;
      console.log('Info mutuelle:', {
        nom: this.mutuelleNom,
        code: this.mutuelleCode,
        email: this.mutuelleEmail,
        telephone: this.mutuelleTelephone
      });
    }
  }

  onFileSelect(event: Event, documentIndex: number) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Valider la taille
      if (file.size > this.maxFileSize) {
        this.documentsRequis[documentIndex].error = `Le fichier ne doit pas dÃ©passer ${this.maxFileSize / (1024 * 1024)} MB`;
        this.documentsRequis[documentIndex].file = null;
        return;
      }

      // Valider le format
      const extension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!this.acceptedFormats.includes(extension)) {
        this.documentsRequis[documentIndex].error = 'Format de fichier non acceptÃ©. Seul le PDF est autorisÃ©.';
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

  addMember(isConseil: boolean = true) {
    const member: ConseilleMember = {
      nom: '',
      prenom: '',
      telephone: '',
      fonction: '',
      casierFile: null,
      casierError: '',
      estAuConseilAdministration: isConseil
    };
    
    if (isConseil) {
      this.conseilleMembers.push(member);
    } else {
      this.organeMembers.push(member);
    }
  }

  removeMember(index: number, isConseil: boolean = true) {
    if (isConseil) {
      this.conseilleMembers.splice(index, 1);
    } else {
      this.organeMembers.splice(index, 1);
    }
  }

  onMemberFileSelect(event: Event, memberIndex: number, isConseil: boolean = true) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const memberArray = isConseil ? this.conseilleMembers : this.organeMembers;

      // Valider la taille
      if (file.size > this.MAX_FILE_SIZE_MEMBER) {
        memberArray[memberIndex].casierError = `Le fichier ne doit pas dÃ©passer 20 MB`;
        memberArray[memberIndex].casierFile = null;
        return;
      }

      // Valider le format
      const extension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!ACCEPTED_FILE_FORMATS.includes(extension)) {
        memberArray[memberIndex].casierError = 'Format acceptÃ©: PDF, JPG, PNG uniquement';
        memberArray[memberIndex].casierFile = null;
        return;
      }

      memberArray[memberIndex].casierFile = file;
      memberArray[memberIndex].casierError = '';
    }
  }

  removeMemberFile(memberIndex: number, isConseil: boolean = true) {
    const memberArray = isConseil ? this.conseilleMembers : this.organeMembers;
    memberArray[memberIndex].casierFile = null;
    memberArray[memberIndex].casierError = '';
  }

  isMemberFormValid(index: number, isConseil: boolean = true): boolean {
    const memberArray = isConseil ? this.conseilleMembers : this.organeMembers;
    const member = memberArray[index];
    
    // Conseil requiert le fichier, Organe ne le requiert pas
    if (isConseil) {
      return (
        member.nom.trim() !== '' &&
        member.prenom.trim() !== '' &&
        member.telephone.trim() !== '' &&
        member.fonction.trim() !== '' &&
        member.casierFile !== null
      );
    } else {
      return (
        member.nom.trim() !== '' &&
        member.prenom.trim() !== '' &&
        member.telephone.trim() !== '' &&
        member.fonction.trim() !== ''
      );
    }
  }

  validateMembers(): boolean {
    // VÃ©rifier qu'au moins un membre du conseil a Ã©tÃ© ajoutÃ©
    if (this.conseilleMembers.length === 0) {
      this.errorMessage.set('Veuillez ajouter au moins un membre du conseil d\'administration');
      return false;
    }

    // VÃ©rifier qu'au moins un membre de l'organe a Ã©tÃ© ajoutÃ©
    if (this.organeMembers.length === 0) {
      this.errorMessage.set('Veuillez ajouter au moins un membre de l\'organe de contrÃ´le');
      return false;
    }

    // Valider tous les membres du conseil (avec fichier)
    let allValid = true;
    this.conseilleMembers.forEach((member) => {
      if (!member.nom.trim() || !member.prenom.trim() || !member.telephone.trim() || !member.fonction.trim() || !member.casierFile) {
        member.casierError = 'Tous les champs sont obligatoires et le fichier est requis';
        allValid = false;
      }
    });

    // Valider tous les membres de l'organe (sans fichier, mais champs obligatoires)
    this.organeMembers.forEach((member) => {
      if (!member.nom.trim() || !member.prenom.trim() || !member.telephone.trim() || !member.fonction.trim()) {
        member.casierError = 'Tous les champs sont obligatoires';
        allValid = false;
      }
    });

    if (!allValid) {
      this.errorMessage.set('Veuillez complÃ©ter tous les champs de tous les membres');
    }

    return allValid;
  }

  hasMembersAdded(): boolean {
    return this.conseilleMembers.length > 0;
  }

  hasOrganeMembers(): boolean {
    return this.organeMembers.length > 0;
  }

  allDocumentsUploaded(): boolean {
    return this.documentsRequis.every(doc => doc.file !== null);
  }

  onSubmit(event?: Event) {
    if (event) {
      event.preventDefault();
    }
    
    // Valider la dÃ©claration sur l'honneur
    if (!this.demandeForm.get('declarationHonneur')?.value) {
      this.errorMessage.set('Vous devez accepter la dÃ©claration sur l\'honneur');
      this.fieldErrors.set({
        declarationHonneur: 'Vous devez accepter la dÃ©claration sur l\'honneur'
      });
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
    
    // Ã‰tape 1 : CrÃ©er la demande
    this.submitting.set(true);
    this.errorMessage.set('');
    this.cdr.detectChanges();

    const demandePayload = {
      numeroArrete: this.demandeForm.get('numeroArrete')?.value,
      numeroArticle: this.demandeForm.get('numeroArticle')?.value,
      dateSignature: this.demandeForm.get('dateSignature')?.value
    };

    this.demandeService.creerDemande(demandePayload).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const demandeId = response.data.id;
          const code = response.data.code;
          
          // Ã‰tape 2 : Uploader les documents un par un
          this.uploaderDocumentsSequentiellement(demandeId, code);
        } else {
          this.errorMessage.set(response.message || 'Erreur lors de la crÃ©ation de la demande');
          this.submitting.set(false);
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        // VÃ©rifier si c'est une erreur de validation (400) avec erreurs par champ
        if (err.status === 400 && err.error?.errors) {
          // Formater les erreurs par champ
          const fieldErrorsObj: Record<string, string> = {};
          let errorLines: string[] = [];
          
          Object.entries(err.error.errors).forEach(([field, message]) => {
            fieldErrorsObj[field] = message as string;
            errorLines.push(`${field}: ${message}`);
          });
          
          this.fieldErrors.set(fieldErrorsObj);
          this.errorMessage.set(errorLines.join('\n'));
        } else {
          // Erreur standard
          const message = err.error?.message || 'Erreur lors de la crÃ©ation de la demande. Veuillez rÃ©essayer.';
          this.errorMessage.set(message);
          this.fieldErrors.set({});
        }
        
        this.submitting.set(false);
        this.cdr.detectChanges();
        // Scroll vers le message d'erreur
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 100);
      }
    });
  }

  private uploaderDocumentsSequentiellement(demandeId: string, code: string) {
    const documentsAUploader = this.documentsRequis.filter(d => d.file !== null);
    let uploadIndex = 0;

    const uploadNext = () => {
      if (uploadIndex >= documentsAUploader.length) {
        // Tous les documents ont Ã©tÃ© uploadÃ©s, passer aux membres
        this.uploaderMembresSequentiellement(demandeId, code);
        return;
      }

      const doc = documentsAUploader[uploadIndex];

      this.demandeService.uploadDocument(demandeId, doc.type, doc.file!).subscribe({
        next: (response) => {
          if (response.success) {
            uploadIndex++;
            uploadNext(); // Uploader le prochain
          } else {
            this.errorMessage.set(`Erreur lors de l'upload du document ${doc.label}`);
            this.submitting.set(false);
            this.cdr.detectChanges();
          }
        },
        error: (err) => {
          this.errorMessage.set(`Erreur lors de l'upload du document ${doc.label}`);
          this.submitting.set(false);
          this.cdr.detectChanges();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    };

    uploadNext(); // DÃ©marrer l'upload du premier document
  }

  private uploaderMembresSequentiellement(demandeId: string, code: string) {
    let totalMembers = this.conseilleMembers.length + this.organeMembers.length;
    let memberIndex = 0;

    const uploadNextMember = () => {
      if (memberIndex >= totalMembers) {
        // Tous les membres ont Ã©tÃ© uploadÃ©s avec succÃ¨s
        this.successMessage.set(`Demande soumise avec succÃ¨s ! Code de suivi: ${code}`);
        this.demandeCode.set(code);
        this.submitting.set(false);
        this.cdr.detectChanges();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Recharger la page aprÃ¨s 3 secondes
        setTimeout(() => {
          location.reload();
        }, 3000);
        
        return;
      }

      // DÃ©terminer si c'est un membre du conseil ou de l'organe
      const isConseil = memberIndex < this.conseilleMembers.length;
      const memberArray = isConseil ? this.conseilleMembers : this.organeMembers;
      const arrayIndex = isConseil ? memberIndex : memberIndex - this.conseilleMembers.length;
      const member = memberArray[arrayIndex];
      const memberType = isConseil ? 'conseil' : 'organe';
      
      // CrÃ©er FormData pour l'upload du membre
      const formData = new FormData();
      formData.append('nom', member.nom);
      formData.append('prenom', member.prenom);
      formData.append('telephone', member.telephone);
      formData.append('fonction', member.fonction);
      formData.append('estAuConseilAdministration', member.estAuConseilAdministration ? 'true' : 'false');
      
      // Ajouter le fichier seulement pour les membres du conseil
      if (member.casierFile) {
        formData.append('cassierFile', member.casierFile);
      }

      this.demandeService.uploadMember(demandeId, formData).subscribe({
        next: (response: any) => {
          if (response.success) {
            memberIndex++;
            uploadNextMember(); // Uploader le prochain membre
          } else {
            this.errorMessage.set(`Erreur lors de l'ajout du membre ${member.nom} ${member.prenom}`);
            this.submitting.set(false);
            this.cdr.detectChanges();
          }
        },
        error: (err: any) => {
          const errorMsg = err.error?.message || `Erreur lors de l'ajout du membre ${member.nom} ${member.prenom}`;
          this.errorMessage.set(errorMsg);
          this.submitting.set(false);
          this.cdr.detectChanges();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    };

    uploadNextMember(); // DÃ©marrer l'upload du premier membre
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
        alert('Code copiÃ© dans le presse-papiers !');
      });
    }
  }

  /**
   * Affiche le formulaire pour crÃ©er une nouvelle demande
   * (aprÃ¨s un rejet par exemple)
   */
  creerNouvelleDemande(): void {
    this.showForm.set(true);
    this.demandeExistante.set(null);
    this.errorMessage.set('');
    this.fieldErrors.set({});
    this.successMessage.set('');
    this.demandeCode.set('');
    this.demandeForm.reset();
    
    // RÃ©initialiser les documents
    this.documentsRequis.forEach(doc => {
      doc.file = null;
      doc.error = '';
    });
    
    // RÃ©initialiser les membres du conseil et l'organe
    this.conseilleMembers = [];
    this.organeMembers = [];
    
    // Scroll vers le haut du formulaire
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * PrÃ©visualise un document dans un modal
   */
  previsualiserDocument(demandeId: string, documentId: string, nomFichier: string = 'Document'): void {
    this.loading.set(true);
    
    this.demandeService.previewDocument(demandeId, documentId).subscribe({
      next: (blob) => {
        // CrÃ©er une URL d'objet Ã  partir du blob
        const objectUrl = URL.createObjectURL(blob);
        this.previewUrl.set(objectUrl);
        this.previewFileName.set(nomFichier);
        this.showPreviewModal.set(true);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set('Erreur lors de la prÃ©visualisation du document');
        this.loading.set(false);
      }
    });
  }

  /**
   * Ferme le modal de prÃ©visualisation
   */
  fermerPreview(): void {
    // LibÃ©rer l'URL d'objet pour Ã©viter les fuites mÃ©moire
    const url = this.previewUrl();
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
    this.showPreviewModal.set(false);
    this.previewUrl.set('');
    this.previewFileName.set('');
  }

  /**
   * TÃ©lÃ©charge un document
   */
  telechargerDocument(demandeId: string, documentId: string, nomFichier: string): void {
    this.loading.set(true);
    
    this.demandeService.downloadDocument(demandeId, documentId).subscribe({
      next: (blob) => {
        // CrÃ©er une URL d'objet et dÃ©clencher le tÃ©lÃ©chargement
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = nomFichier;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        // LibÃ©rer l'URL aprÃ¨s un court dÃ©lai
        setTimeout(() => URL.revokeObjectURL(objectUrl), 100);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set('Erreur lors du tÃ©lÃ©chargement du document');
        this.loading.set(false);
      }
    });
  }

  /**
   * PrÃ©visualise un casier judiciaire
   */
  previsualiserCasier(urlCasier: string, nomMembre: string): void {
    // Construire l'URL complÃ¨te si nÃ©cessaire
    let urlComplete = urlCasier;
    if (!urlCasier.startsWith('http')) {
      urlComplete = 'http://' + urlCasier;
    }
    
    // Ouvrir dans une nouvelle fenÃªtre
    window.open(urlComplete, '_blank');
  }

}

