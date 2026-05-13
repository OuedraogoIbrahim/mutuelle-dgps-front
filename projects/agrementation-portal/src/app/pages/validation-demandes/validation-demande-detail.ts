import { Component, OnInit, AfterViewInit, OnDestroy, inject, signal, input, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { createIcons, icons } from 'lucide';
import { ValidateurAgrementService } from '../../services/validateur-agrement.service';
import { CommentaireService } from '../../services/commentaire.service';
import { DemandeAgrementService } from '../../services/demande-agrement.service';
import { DemandeAgrement, TYPE_DOCUMENT_LABELS, DOMAINE_ACTIVITE_LABELS, TypeDocument } from '../../models/demande-agrement.models';
import { Commentaire, Synthese } from '../../models/commentaire.models';
import { SanitizerPipe } from '../../pipes/sanitizer.pipe';

@Component({
    selector: 'app-validation-demande-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, SanitizerPipe],
    templateUrl: './validation-demande-detail.html',
    styleUrl: './validation-demande-detail.css'
})
export class ValidationDemandeDetailComponent implements OnInit, AfterViewInit, OnDestroy {
    private validateurService = inject(ValidateurAgrementService);
    private commentaireService = inject(CommentaireService);
    private demandeService = inject(DemandeAgrementService);
    private cdr = inject(ChangeDetectorRef);

    id = input.required<string>();

    demande = signal<DemandeAgrement | null>(null);
    commentaires = signal<Commentaire[]>([]);
    synthese = signal<Synthese | null>(null);
    loading = signal(true);
    error = signal<string | null>(null);

    // Actions
    actionLoading = signal(false);
    showRejectModal = signal(false);
    showValidateModal = signal(false);
    motifRejet = '';
    actionSuccess = signal('');

    // Visualisation PDF
    selectedDocumentId: string | null = null;
    pdfUrl: string | null = null;

    typeDocumentLabels = TYPE_DOCUMENT_LABELS;
    domaineActiviteLabels = DOMAINE_ACTIVITE_LABELS;

    getDomaineActiviteLabel(): string {
        const demande = this.demande();
        if (!demande || !demande.domaineActivite) {
            return '';
        }
        return DOMAINE_ACTIVITE_LABELS[demande.domaineActivite] || demande.domaineActivite;
    }

    ngOnInit() {
        this.loadDemande();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadDemande() {
        this.loading.set(true);
        this.error.set(null);

        this.validateurService.getDemandeById(this.id()).subscribe({
            next: (response) => {
                this.demande.set(response.data);
                this.loading.set(false);
                this.loadCommentaires();
                this.loadSynthese();
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du chargement de la demande';
                this.error.set(errorMessage);
                this.loading.set(false);
            }
        });
    }

    loadCommentaires() {
        this.commentaireService.getCommentairesDossier(this.id()).subscribe({
            next: (commentaires) => {
                this.commentaires.set(commentaires);
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
            }
        });
    }

    loadSynthese() {
        this.commentaireService.getSynthese(this.id()).subscribe({
            next: (synthese) => {
                this.synthese.set(synthese);
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
            }
        });
    }

    viewDocument(documentId: string) {
        this.selectedDocumentId = documentId;
        
        if (this.pdfUrl) {
            URL.revokeObjectURL(this.pdfUrl);
        }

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

    downloadDocument(documentId: string, nomFichier: string) {
        this.demandeService.viewDocumentBlob(documentId).subscribe({
            next: (blob: Blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = nomFichier;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            },
            error: (err: any) => {
                this.error.set('Erreur lors du tÃ©lÃ©chargement du document');
            }
        });
    }

    openPdfInNewTab() {
        if (this.pdfUrl) {
            window.open(this.pdfUrl, '_blank');
        }
    }

    getDocTypeLabel(type: TypeDocument): string {
        return TYPE_DOCUMENT_LABELS[type] || type;
    }

    valider() {
        this.showValidateModal.set(true);
    }

    confirmerValidation() {
        this.actionLoading.set(true);
        this.error.set(null);
        this.actionSuccess.set('');

        this.validateurService.validerDemande(this.id()).subscribe({
            next: (response) => {
                this.demande.set(response.data);
                this.actionLoading.set(false);
                this.showValidateModal.set(false);
                this.actionSuccess.set(response.message || 'Demande validÃ©e avec succÃ¨s');
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors de la validation';
                this.error.set(errorMessage);
                this.actionLoading.set(false);
            }
        });
    }

    rejeter() {
        if (!this.motifRejet.trim()) {
            this.error.set('Le motif de rejet est obligatoire');
            return;
        }

        this.actionLoading.set(true);
        this.error.set(null);
        this.actionSuccess.set('');

        this.validateurService.rejeterDemande(this.id(), this.motifRejet).subscribe({
            next: (response) => {
                this.demande.set(response.data);
                this.actionLoading.set(false);
                this.showRejectModal.set(false);
                this.actionSuccess.set(response.message || 'Demande rejetÃ©e');
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du rejet';
                this.error.set(errorMessage);
                this.actionLoading.set(false);
            }
        });
    }

    closeRejectModal() {
        this.showRejectModal.set(false);
        this.motifRejet = '';
    }

    closeValidateModal() {
        this.showValidateModal.set(false);
    }

    getTypeLabel(type: string | undefined): string {
        if (!type) return '-';
        const labels: Record<string, string> = {
            'COMMUNAUTAIRE': 'Communautaire',
            'PROFESSIONNELLE': 'Professionnelle',
            'INTERPROFESSIONNELLE': 'Interprofessionnelle',
            'INITIATIVE_MUTUALISTE': 'Initiative mutualiste'
        };
        return labels[type] || type;
    }

    getStatutLabel(statut: string): string {
        const labels: Record<string, string> = {
            'APPROUVEE': 'ApprouvÃ©e',
            'TERMINEE': 'TerminÃ©e',
            'REJETEE': 'RejetÃ©e'
        };
        return labels[statut] || statut;
    }

    getStatutColor(statut: string): string {
        const colors: Record<string, string> = {
            'APPROUVEE': 'bg-blue-100 text-blue-800',
            'TERMINEE': 'bg-green-100 text-green-800',
            'REJETEE': 'bg-red-100 text-red-800'
        };
        return colors[statut] || 'bg-gray-100 text-gray-800';
    }

    formatFileSize(bytes: number): string {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    ngOnDestroy() {
        if (this.pdfUrl) {
            URL.revokeObjectURL(this.pdfUrl);
        }
    }
}

