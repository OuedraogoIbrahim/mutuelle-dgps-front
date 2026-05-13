import { Component, OnInit, inject, signal, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  DemandeAgrementAdminService,
  DemandeAgrement,
  StatutDemandeAgrement,
  STATUT_DEMANDE_LABELS,
  STATUT_COLORS,
  TYPE_MUTUELLE_LABELS,
  TYPE_DOCUMENT_LABELS,
  DocumentInfo
} from '@mutuelle/core';
import { SanitizerPipe } from '../../pipes/sanitizer.pipe';

@Component({
  selector: 'app-demande-agrement-details',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, SanitizerPipe],
  templateUrl: './demande-agrement-details.html',
  styleUrl: './demande-agrement-details.css'
})
export class DemandeAgrementDetailsComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private demandeService = inject(DemandeAgrementAdminService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  // Signals
  demande = signal<DemandeAgrement | null>(null);
  loading = signal(false);
  processing = signal(false);
  error = signal('');
  successMessage = signal('');

  // Formulaires
  approuverForm!: FormGroup;
  rejeterForm!: FormGroup;

  // Modals
  showApprouverModal = false;
  showRejeterModal = false;

  // Visualisation PDF
  selectedDocumentId: string | null = null;
  pdfUrl: string | null = null;

  // Constantes pour le template
  statutLabels = STATUT_DEMANDE_LABELS;
  statutColors = STATUT_COLORS;
  typeMutuelleLabels = TYPE_MUTUELLE_LABELS;
  typeDocumentLabels = TYPE_DOCUMENT_LABELS;

  ngOnInit() {
    this.initForms();
    this.loadDemande();
  }

  initForms() {
    this.approuverForm = this.fb.group({
      commentaire: ['']
    });

    this.rejeterForm = this.fb.group({
      motifRejet: ['', Validators.required]
    });
  }

  loadDemande() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/demandes-agrement']);
      return;
    }

    this.loading.set(true);
    this.demandeService.getDemandeById(id).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.demande.set(response.data);
        } else {
          this.error.set('Demande non trouvÃ©e');
        }
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error.set('Erreur lors du chargement de la demande');
        this.loading.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  openApprouverModal() {
    this.showApprouverModal = true;
    this.approuverForm.reset();
  }

  closeApprouverModal() {
    this.showApprouverModal = false;
  }

  openRejeterModal() {
    this.showRejeterModal = true;
    this.rejeterForm.reset();
  }

  closeRejeterModal() {
    this.showRejeterModal = false;
  }

  approuverDemande() {
    const demande = this.demande();
    if (!demande) return;

    this.processing.set(true);
    this.error.set('');

    const request = {
      commentaire: this.approuverForm.value.commentaire || undefined
    };

    this.demandeService.approuverDemande(demande.id, request).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.successMessage.set('Demande approuvÃ©e avec succÃ¨s. La mutuelle a Ã©tÃ© crÃ©Ã©e.');
          this.closeApprouverModal();
          this.loadDemande(); // Recharger pour voir le nouveau statut
        } else {
          this.error.set(response.message || 'Erreur lors de l\'approbation');
        }
        this.processing.set(false);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error.set(err.error?.message || 'Erreur lors de l\'approbation de la demande');
        this.processing.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  rejeterDemande() {
    if (this.rejeterForm.invalid) {
      this.rejeterForm.markAllAsTouched();
      return;
    }

    const demande = this.demande();
    if (!demande) return;

    this.processing.set(true);
    this.error.set('');

    const request = {
      motifRejet: this.rejeterForm.value.motifRejet
    };

    this.demandeService.rejeterDemande(demande.id, request).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.successMessage.set('Demande rejetÃ©e avec succÃ¨s.');
          this.closeRejeterModal();
          this.loadDemande();
        } else {
          this.error.set(response.message || 'Erreur lors du rejet');
        }
        this.processing.set(false);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error.set(err.error?.message || 'Erreur lors du rejet de la demande');
        this.processing.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  downloadDocument(documentId: string, nomFichier: string) {
    this.demandeService.downloadDocument(documentId).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = nomFichier;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err: any) => {
        this.error.set('Erreur lors du tÃ©lÃ©chargement du document');
        this.cdr.detectChanges();
      }
    });
  }

  viewDocument(documentId: string) {
    this.selectedDocumentId = documentId;
    
    // LibÃ©rer l'ancienne URL si elle existe
    if (this.pdfUrl) {
      URL.revokeObjectURL(this.pdfUrl);
    }

    // Charger le document en blob
    this.demandeService.viewDocumentBlob(documentId).subscribe({
      next: (blob: Blob) => {
        this.pdfUrl = URL.createObjectURL(blob);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error.set('Erreur lors du chargement du document');
        this.cdr.detectChanges();
      }
    });
  }

  openPdfInNewTab() {
    if (this.pdfUrl) {
      window.open(this.pdfUrl, '_blank');
    }
  }

  ngOnDestroy() {
    // LibÃ©rer l'URL object lors de la destruction du composant
    if (this.pdfUrl) {
      URL.revokeObjectURL(this.pdfUrl);
    }
  }

  getStatutBadgeClass(statut: StatutDemandeAgrement): string {
    return `px-3 py-1 rounded-full text-xs font-medium ${this.statutColors[statut]}`;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  canApproveOrReject(): boolean {
    const demande = this.demande();
    return demande?.statut === StatutDemandeAgrement.EN_ATTENTE || 
           demande?.statut === StatutDemandeAgrement.EN_COURS_EXAMEN;
  }

  hasAllDocuments(): boolean {
    const demande = this.demande();
    return (demande?.documents?.length || 0) >= 6;
  }
}

