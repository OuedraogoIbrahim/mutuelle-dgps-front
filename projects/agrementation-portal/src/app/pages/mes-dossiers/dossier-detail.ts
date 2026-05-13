import { Component, OnInit, inject, signal, computed, AfterViewInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { createIcons, icons } from 'lucide';
import { AssignationService } from '../../services/assignation.service';
import { CommentaireService } from '../../services/commentaire.service';
import { AuthService } from '../../services/auth.service';
import { ValidateurAgrementService } from '../../services/validateur-agrement.service';
import { DossierDetailResponse, DocumentInfo } from '../../models/assignation.models';
import { Commentaire, Synthese } from '../../models/commentaire.models';
import { DOMAINE_ACTIVITE_LABELS } from '../../models/demande-agrement.models';
import { SanitizerPipe } from '../../pipes/sanitizer.pipe';

@Component({
    selector: 'app-dossier-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, SanitizerPipe],
    templateUrl: './dossier-detail.html',
    styleUrls: ['./dossier-detail.css']
})
export class DossierDetailComponent implements OnInit, AfterViewInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private assignationService = inject(AssignationService);
    private commentaireService = inject(CommentaireService);
    private authService = inject(AuthService);
    private validateurService = inject(ValidateurAgrementService);

    // State
    assignation = signal<DossierDetailResponse | null>(null);
    commentaires = signal<Commentaire[]>([]);
    synthese = signal<Synthese | null>(null);
    loading = signal(true);
    error = signal<string | null>(null);

    // User info
    currentUser = computed(() => this.authService.getCurrentUser());
    isResponsable = computed(() => this.assignation()?.peutFaireSynthese || false);

    // Computed from assignation
    demande = computed(() => this.assignation()?.demande || null);
    
    // Documents accessibles
    documents = computed(() => {
        const assignation = this.assignation();
        if (!assignation) return [];
        
        
        if (assignation.accesTousDocuments) {
            return assignation.demande.documents || [];
        }
        
        const authorizedIds = assignation.documentsAutorises || [];
        const filtered = (assignation.demande.documents || []).filter(doc => 
            authorizedIds.includes(doc.id)
        );
        return filtered;
    });
    
    selectedDocument = signal<DocumentInfo | null>(null);
    documentUrl = signal<string | null>(null);
    loadingDocument = signal(false);

    // Filtered membres du bureau
    membresBureauConseil = computed(() => {
        const demande = this.demande();
        return (demande?.membresBureau || []).filter(m => m.appartientConseilAdministration !== false);
    });

    membresBureauOrgane = computed(() => {
        const demande = this.demande();
        return (demande?.membresBureau || []).filter(m => m.appartientConseilAdministration === false);
    });

    // Type de demande pour affichage conditionnel
    demandeType = computed(() => {
        const demande = this.demande();
        const type = demande?.type?.toLowerCase() || 'mutuelle';
        if (type.includes('federation')) return 'federation';
        if (type.includes('union')) return 'union';
        return 'mutuelle';
    });

    // Commentaires
    showCommentForm = signal(false);
    commentForm = signal({ contenu: '' });
    editingComment = signal<Commentaire | null>(null);
    savingComment = signal(false);

    // SynthÃ¨se
    showSyntheseForm = signal(false);
    syntheseForm = signal({ contenu: '' });
    savingSynthese = signal(false);

    // DÃ©cision
    showDecisionModal = signal(false);
    decisionForm = signal({ decision: 'APPROUVEE' as 'APPROUVEE' | 'REJETEE', motif: '' });
    savingDecision = signal(false);

    // Actions de validation/immatriculation (pour les mutuelles)
    showRejectModal = signal(false);
    showValidateModal = signal(false);
    selectedDomaineActivite = '';
    motifRejet = '';
    actionLoading = signal(false);
    actionSuccess = signal('');

    ngOnInit() {
        const demandeId = this.route.snapshot.paramMap.get('id');
        if (demandeId) {
            this.loadDossier(demandeId);
        }
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    @HostListener('document:keydown.escape')
    onEscapeKey() {
        if (this.selectedDocument()) {
            this.selectedDocument.set(null);
        }
    }

    loadDossier(demandeId: string) {
        this.loading.set(true);
        this.error.set(null);

        // Charger l'assignation (contient dÃ©jÃ  toutes les infos de la demande)
        this.assignationService.getDossierAssigne(demandeId).subscribe({
            next: (assignation) => {
                this.assignation.set(assignation);
                this.loading.set(false);
                this.loadCommentaires(demandeId);
                this.loadSynthese(demandeId);
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Erreur lors du chargement du dossier');
                this.loading.set(false);
            }
        });
    }

    loadCommentaires(demandeId: string) {
        this.commentaireService.getCommentairesDossier(demandeId).subscribe({
            next: (commentaires) => {
                if (commentaires.length > 0) {
                }
                this.commentaires.set(commentaires);
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
            }
        });
    }

    loadSynthese(demandeId: string) {
        this.commentaireService.getSynthese(demandeId).subscribe({
            next: (synthese) => {
                if (synthese) {
                }
                this.synthese.set(synthese);
                if (synthese) {
                    this.syntheseForm.set({ contenu: synthese.contenu });
                }
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                if (err.status === 404) {
                } else {
                }
            }
        });
    }

    // Gestion des documents
    viewDocument(doc: DocumentInfo) {
        const demandeId = this.assignation()?.demande.id;
        if (!demandeId) return;

        this.selectedDocument.set(doc);
        this.loadingDocument.set(true);
        this.documentUrl.set(null);

        this.assignationService.visualiserDocument(demandeId, doc.id).subscribe({
            next: (blob: Blob) => {
                const url = window.URL.createObjectURL(blob);
                this.documentUrl.set(url);
                this.loadingDocument.set(false);
            },
            error: (err: any) => {
                this.error.set(err.error?.message || 'Erreur lors de la visualisation du document');
                this.loadingDocument.set(false);
            }
        });
    }

    downloadDocument(doc: DocumentInfo) {
        const demandeId = this.assignation()?.demande.id;
        if (!demandeId) return;

        this.assignationService.telechargerDocument(demandeId, doc.id).subscribe({
            next: (blob: Blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = doc.nomFichier;
                link.click();
                window.URL.revokeObjectURL(url);
            },
            error: (err: any) => {
                this.error.set(err.error?.message || 'Erreur lors du tÃ©lÃ©chargement');
            }
        });
    }

    // Gestion des commentaires
    openCommentForm() {
        this.showCommentForm.set(true);
        this.commentForm.set({ contenu: '' });
        this.editingComment.set(null);
    }

    editComment(comment: Commentaire) {
        this.editingComment.set(comment);
        this.commentForm.set({ contenu: comment.contenu });
        this.showCommentForm.set(true);
        setTimeout(() => createIcons({ icons }), 0);
    }

    cancelComment() {
        this.showCommentForm.set(false);
        this.commentForm.set({ contenu: '' });
        this.editingComment.set(null);
    }

    saveComment() {
        const demandeId = this.route.snapshot.paramMap.get('id');
        if (!demandeId || !this.commentForm().contenu.trim()) return;

        this.savingComment.set(true);

        const operation = this.editingComment()
            ? this.commentaireService.modifierCommentaire(
                this.editingComment()!.id, 
                { contenu: this.commentForm().contenu }
            )
            : this.commentaireService.ajouterCommentaire(
                demandeId, 
                { contenu: this.commentForm().contenu }
            );

        operation.subscribe({
            next: () => {
                this.loadCommentaires(demandeId);
                this.cancelComment();
                this.savingComment.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Erreur lors de la sauvegarde du commentaire');
                this.savingComment.set(false);
            }
        });
    }

    deleteComment(comment: Commentaire) {
        if (!confirm('ÃŠtes-vous sÃ»r de vouloir supprimer ce commentaire ?')) return;

        const demandeId = this.route.snapshot.paramMap.get('id');
        if (!demandeId) return;

        this.commentaireService.supprimerCommentaire(comment.id).subscribe({
            next: () => {
                this.loadCommentaires(demandeId);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Erreur lors de la suppression du commentaire');
            }
        });
    }

    canEditComment(comment: Commentaire): boolean {
        const user = this.currentUser();
        return user?.id === comment.auteur.id;
    }

    // Gestion de la synthÃ¨se
    openSyntheseForm() {
        this.showSyntheseForm.set(true);
        const existing = this.synthese();
        this.syntheseForm.set({ contenu: existing?.contenu || '' });
    }

    cancelSynthese() {
        this.showSyntheseForm.set(false);
    }

    saveSynthese() {
        const demandeId = this.route.snapshot.paramMap.get('id');
        if (!demandeId || !this.syntheseForm().contenu.trim()) return;

        this.savingSynthese.set(true);

        this.commentaireService.creerOuModifierSynthese(
            demandeId,
            { contenu: this.syntheseForm().contenu }
        ).subscribe({
            next: () => {
                this.loadSynthese(demandeId);
                this.cancelSynthese();
                this.savingSynthese.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Erreur lors de la sauvegarde de la synthÃ¨se');
                this.savingSynthese.set(false);
            }
        });
    }

    // Gestion de la dÃ©cision
    openDecisionModal(decision: 'APPROUVEE' | 'REJETEE') {
        this.decisionForm.set({ decision, motif: '' });
        this.showDecisionModal.set(true);
        setTimeout(() => createIcons({ icons }), 0);
    }

    cancelDecision() {
        this.showDecisionModal.set(false);
        this.decisionForm.set({ decision: 'APPROUVEE', motif: '' });
    }

    submitDecision() {
        const demandeId = this.route.snapshot.paramMap.get('id');
        if (!demandeId) return;

        this.savingDecision.set(true);

        const form = this.decisionForm();
        const action$ = form.decision === 'APPROUVEE' 
            ? this.commentaireService.approuverDossier(demandeId, form.motif)
            : this.commentaireService.rejeterDossier(demandeId, form.motif);

        action$.subscribe({
            next: () => {
                this.cancelDecision();
                this.savingDecision.set(false);
                // Recharger pour avoir le nouveau statut
                this.loadDossier(demandeId);
            },
            error: (err: any) => {
                this.error.set(err.error?.message || 'Erreur lors de la prise de dÃ©cision');
                this.savingDecision.set(false);
            }
        });
    }

    peutPrendreDecision(): boolean {
        const demande = this.demande();
        const isResp = this.isResponsable();
        const hasSynthese = this.synthese() !== null;
        
        return isResp && 
            //    hasSynthese && 
               demande?.statut !== 'APPROUVEE' && 
               demande?.statut !== 'REJETEE' &&
               demande?.statut !== 'TERMINEE';
    }

    getStatutBadgeClass(statut: string): string {
        const classes: Record<string, string> = {
            'EN_ATTENTE': 'bg-amber-100 text-amber-800',
            'EN_COURS_TRAITEMENT': 'bg-blue-100 text-blue-800',
            'APPROUVEE': 'bg-green-100 text-green-800',
            'REJETEE': 'bg-red-100 text-red-800',
            'ANNULEE': 'bg-gray-100 text-gray-800'
        };
        return classes[statut] || 'bg-gray-100 text-gray-800';
    }

    getStatutLibelle(statut: string): string {
        const libelles: Record<string, string> = {
            'EN_ATTENTE': 'En attente',
            'EN_COURS_TRAITEMENT': 'En cours de traitement',
            'APPROUVEE': 'ApprouvÃ©e',
            'REJETEE': 'RejetÃ©e',
            'ANNULEE': 'AnnulÃ©e'
        };
        return libelles[statut] || statut;
    }

    domaineActiviteLabels = DOMAINE_ACTIVITE_LABELS;

    getDomaineActiviteLabel(): string {
        const demande = this.demande();
        if (!demande || !demande.domaineActivite) {
            return '';
        }
        return DOMAINE_ACTIVITE_LABELS[demande.domaineActivite] || demande.domaineActivite;
    }

    /**
     * Actions de validation et immatriculation (pour les mutuelles)
     */
    valider() {
        this.showValidateModal.set(true);
    }

    confirmerValidation() {
        const demandeId = this.route.snapshot.paramMap.get('id');
        if (!demandeId) return;

        this.actionLoading.set(true);
        this.error.set(null);
        this.actionSuccess.set('');

        this.validateurService.validerDemande(demandeId, { 
            domaineActivite: this.selectedDomaineActivite 
        }).subscribe({
            next: (response) => {
                this.actionLoading.set(false);
                this.showValidateModal.set(false);
                this.selectedDomaineActivite = '';
                this.actionSuccess.set(response.message || 'Demande validÃ©e et immatriculÃ©e avec succÃ¨s');
                // Recharger le dossier
                this.loadDossier(demandeId);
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

        const demandeId = this.route.snapshot.paramMap.get('id');
        if (!demandeId) return;

        this.actionLoading.set(true);
        this.error.set(null);
        this.actionSuccess.set('');

        this.validateurService.rejeterDemande(demandeId, this.motifRejet).subscribe({
            next: (response) => {
                this.actionLoading.set(false);
                this.showRejectModal.set(false);
                this.actionSuccess.set(response.message || 'Demande rejetÃ©e');
                // Recharger le dossier
                this.loadDossier(demandeId);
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
        this.selectedDomaineActivite = '';
    }

    // Gestion du casier judiciaire des membres
    previsualiserCasierMembre(urlCasier: string) {
        if (urlCasier) {
            // VÃ©rifier et corriger l'URL si nÃ©cessaire (enlever les doubles //)
            let urlComplet = urlCasier;
            if (!urlComplet.startsWith('http://') && !urlComplet.startsWith('https://')) {
                urlComplet = 'http://' + urlComplet;
            }
            // Nettoyer les doubles slash
            urlComplet = urlComplet.replace(/([^:]\/)\/+/g, '$1');
            window.open(urlComplet, '_blank');
        }
    }

    telechargerCasierMembre(urlCasier: string, nomMembre: string) {
        if (urlCasier) {
            let urlComplet = urlCasier;
            if (!urlComplet.startsWith('http://') && !urlComplet.startsWith('https://')) {
                urlComplet = 'http://' + urlComplet;
            }
            urlComplet = urlComplet.replace(/([^:]\/)\/+/g, '$1');
            
            // TÃ©lÃ©charger via fetch avec blob
            fetch(urlComplet)
                .then(response => {
                    if (!response.ok) throw new Error('Erreur lors du tÃ©lÃ©chargement');
                    return response.blob();
                })
                .then(blob => {
                    const blobUrl = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = blobUrl;
                    link.download = `casier-judiciaire-${nomMembre}.pdf`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(blobUrl);
                })
                .catch(err => {
                    this.error.set('Erreur lors du tÃ©lÃ©chargement du fichier');
                });
        }
    }
}

