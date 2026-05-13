import { Component, OnInit, AfterViewInit, OnDestroy, inject, signal, input, ChangeDetectorRef, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { createIcons, icons } from 'lucide';
import { DemandeAgrementService } from '../../services/demande-agrement.service';
import { AssignationService } from '../../services/assignation.service';
import { AuthService } from '../../services/auth.service';
import { SanitizerPipe } from '../../pipes/sanitizer.pipe';
import {
    DemandeAgrement,
    STATUT_LABELS,
    STATUT_COLORS,
    TYPE_MUTUELLE_LABELS,
    DOMAINE_ACTIVITE_LABELS,
    TYPE_DOCUMENT_LABELS,
    StatutDemande,
    TypeMutuelle,
    TypeDocument
} from '../../models/demande-agrement.models';
import {
    UtilisateurCotems,
    AssignationDossier,
    AssignationRequest
} from '../../models/assignation.models';

@Component({
    selector: 'app-demande-agrement-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, SanitizerPipe],
    templateUrl: './demande-agrement-detail.html',
    styleUrl: './demande-agrement-detail.css'
})
export class DemandeAgrementDetail implements OnInit, AfterViewInit, OnDestroy {
    private demandeService = inject(DemandeAgrementService);
    private assignationService = inject(AssignationService);
    private authService = inject(AuthService);
    private activatedRoute = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);

    id = input.required<string>();
    demandeType = signal<'mutuelle' | 'federation' | 'union'>('mutuelle');

    demande = signal<DemandeAgrement | null>(null);
    loading = signal(true);
    error = signal<string | null>(null);

    // Membres du Conseil et Organe de ContrÃ´le
    membresBureauConseil = computed(() => {
        const demande = this.demande();
        return (demande?.membresBureau || []).filter(m => m.appartientConseilAdministration !== false);
    });

    membresBureauOrgane = computed(() => {
        const demande = this.demande();
        return (demande?.membresBureau || []).filter(m => m.appartientConseilAdministration === false);
    });

    // Actions
    actionLoading = signal(false);
    showRejectModal = signal(false);
    showDocsIncompletsModal = signal(false);
    motifRejet = '';
    commentaireDocuments = '';
    actionSuccess = signal('');

    // Visualisation PDF
    selectedDocumentId: string | null = null;
    pdfUrl: string | null = null;

    // Membres du Bureau
    selectedMemberCasierUrl: string | null = null;
    memberCasierPdfUrl: string | null = null;

    // Assignations
    showAssignationModal = signal(false);
    assignations = signal<AssignationDossier[]>([]);
    utilisateursCotems = signal<UtilisateurCotems[]>([]);
    loadingUtilisateurs = signal(false);
    loadingAssignations = signal(false);
    assignationLoading = signal(false);
    selectedAssignations: AssignationRequest[] = [];

    // VÃ©rifier si l'utilisateur est secrÃ©tariat COTEMS
    isSecretariatCotems = computed(() => {
        const currentUser = this.authService.getCurrentUser();
        return currentUser?.role?.nom === 'SECRETARIAT_COTEMS';
    });

    statutLabels = STATUT_LABELS;
    statutColors = STATUT_COLORS;
    typeMutuelleLabels = TYPE_MUTUELLE_LABELS;
    domaineActiviteLabels = DOMAINE_ACTIVITE_LABELS;
    typeDocumentLabels = TYPE_DOCUMENT_LABELS;

    ngOnInit() {
        // DÃ©terminer le type Ã  partir de l'URL
        const url = this.activatedRoute.snapshot.url;
        if (url.length > 1) {
            if (url[1].path === 'federations') {
                this.demandeType.set('federation');
            } else if (url[1].path === 'unions') {
                this.demandeType.set('union');
            }
        }
        
        this.loadDemande();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadDemande() {
        this.loading.set(true);
        this.error.set(null);

        let serviceCall;
        const type = this.demandeType();

        if (type === 'federation') {
            serviceCall = this.demandeService.getByIdFederation(this.id());
        } else if (type === 'union') {
            serviceCall = this.demandeService.getByIdUnion(this.id());
        } else {
            serviceCall = this.demandeService.getById(this.id());
        }

        serviceCall.subscribe({
            next: (response) => {
                
                this.demande.set(response.data);
                this.loading.set(false);
                setTimeout(() => createIcons({ icons }), 50);
                
                // Charger les assignations si secrÃ©tariat
                if (this.isSecretariatCotems()) {
                    this.loadAssignations();
                }
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du chargement de la demande';
                this.error.set(errorMessage);
                this.loading.set(false);
            }
        });
    }

    loadAssignations() {
        this.loadingAssignations.set(true);
        this.assignationService.getAssignationsDossier(this.id()).subscribe({
            next: (assignations) => {
                this.assignations.set(assignations);
                this.loadingAssignations.set(false);
                // Recharger les icÃ´nes Lucide
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
                this.loadingAssignations.set(false);
            }
        });
    }

    openAssignationModal() {
        this.showAssignationModal.set(true);
        this.loadUtilisateursCotems();
        
        // PrÃ©-remplir avec les assignations existantes
        const currentAssignations = this.assignations();
        this.selectedAssignations = currentAssignations.map(a => ({
            userId: a.utilisateurCotems.id,
            accesTousDocuments: a.accesTousDocuments,
            documentsAutorises: a.documentsAutorises?.map(d => d.id) || [],
            peutFaireSynthese: a.peutFaireSynthese
        }));
    }

    loadUtilisateursCotems() {
        this.loadingUtilisateurs.set(true);
        this.assignationService.getUtilisateursCotems(0, 100).subscribe({
            next: (response) => {
                this.utilisateursCotems.set(response.data || []);
                this.loadingUtilisateurs.set(false);
            },
            error: (err) => {
                this.utilisateursCotems.set([]);
                this.loadingUtilisateurs.set(false);
            }
        });
    }

    toggleUserAssignation(userId: string) {
        const index = this.selectedAssignations.findIndex(a => a.userId === userId);
        if (index >= 0) {
            this.selectedAssignations.splice(index, 1);
        } else {
            this.selectedAssignations.push({
                userId,
                accesTousDocuments: true,
                documentsAutorises: [],
                peutFaireSynthese: false
            });
        }
    }

    isUserAssigned(userId: string): boolean {
        return this.selectedAssignations.some(a => a.userId === userId);
    }

    toggleAccesComplet(userId: string) {
        const assignation = this.selectedAssignations.find(a => a.userId === userId);
        if (assignation) {
            assignation.accesTousDocuments = !assignation.accesTousDocuments;
            if (assignation.accesTousDocuments) {
                assignation.documentsAutorises = [];
            }
        }
    }

    toggleDocumentAccess(userId: string, documentId: string) {
        const assignation = this.selectedAssignations.find(a => a.userId === userId);
        if (assignation && !assignation.accesTousDocuments) {
            const index = assignation.documentsAutorises.indexOf(documentId);
            if (index >= 0) {
                assignation.documentsAutorises.splice(index, 1);
            } else {
                assignation.documentsAutorises.push(documentId);
            }
        }
    }

    isDocumentAuthorized(userId: string, documentId: string): boolean {
        const assignation = this.selectedAssignations.find(a => a.userId === userId);
        return assignation?.documentsAutorises?.includes(documentId) || false;
    }

    hasAccesTousDocuments(userId: string): boolean {
        const assignation = this.selectedAssignations.find(a => a.userId === userId);
        return assignation?.accesTousDocuments || false;
    }

    shouldShowDocumentSelection(userId: string): boolean {
        const assignation = this.selectedAssignations.find(a => a.userId === userId);
        return assignation ? !assignation.accesTousDocuments : false;
    }

    hasDocuments(): boolean {
        return (this.demande()?.documents?.length || 0) > 0;
    }

    peutAssigner(): boolean {
        const demande = this.demande();
        if (!demande) return false;
        // Impossible d'assigner si la demande est dÃ©jÃ  approuvÃ©e, rejetÃ©e ou terminÃ©e
        return demande.statut !== 'APPROUVEE' && demande.statut !== 'REJETEE' && demande.statut !== 'TERMINEE';
    }

    toggleResponsableSynthese(userId: string) {
        // Seul un utilisateur peut Ãªtre responsable de la synthÃ¨se
        this.selectedAssignations.forEach(a => {
            a.peutFaireSynthese = a.userId === userId;
        });
    }

    getResponsableSynthese(): string | null {
        return this.selectedAssignations.find(a => a.peutFaireSynthese)?.userId || null;
    }

    saveAssignations() {
        if (this.selectedAssignations.length === 0) {
            this.error.set('Veuillez assigner au moins un utilisateur');
            return;
        }

        // Validation : documents autorisÃ©s requis si accÃ¨s non complet
        const invalidAssignations = this.selectedAssignations.filter(
            a => !a.accesTousDocuments && a.documentsAutorises.length === 0
        );
        if (invalidAssignations.length > 0) {
            this.error.set('Veuillez autoriser au moins un document pour les utilisateurs sans accÃ¨s complet');
            return;
        }

        // Validation : un responsable de synthÃ¨se requis
        const responsable = this.selectedAssignations.find(a => a.peutFaireSynthese);
        if (!responsable) {
            this.error.set('Veuillez dÃ©signer un responsable de la synthÃ¨se');
            return;
        }

        this.assignationLoading.set(true);
        const payload = { assignations: this.selectedAssignations };
        
        // Utiliser PUT si des assignations existent dÃ©jÃ , POST sinon
        const request = this.assignations().length > 0
            ? this.assignationService.modifierAssignations(this.id(), payload)
            : this.assignationService.assignerDossier(this.id(), payload);

        request.subscribe({
            next: (assignations) => {
                this.assignations.set(assignations);
                this.assignationLoading.set(false);
                this.showAssignationModal.set(false);
                this.actionSuccess.set('Assignations enregistrÃ©es avec succÃ¨s');
                setTimeout(() => this.actionSuccess.set(''), 3000);
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors de l\'enregistrement des assignations';
                this.error.set(errorMessage);
                this.assignationLoading.set(false);
            }
        });
    }

    retirerAssignation(assignationId: string) {
        if (!confirm('Voulez-vous vraiment retirer cette assignation ?')) {
            return;
        }

        this.assignationService.retirerAssignation(assignationId).subscribe({
            next: () => {
                this.loadAssignations();
                this.actionSuccess.set('Assignation retirÃ©e avec succÃ¨s');
                setTimeout(() => this.actionSuccess.set(''), 3000);
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du retrait de l\'assignation';
                this.error.set(errorMessage);
            }
        });
    }

    approuver() {
        this.actionLoading.set(true);
        this.demandeService.approuver(this.id()).subscribe({
            next: () => {
                this.actionSuccess.set('Demande approuvÃ©e avec succÃ¨s. La mutuelle a Ã©tÃ© crÃ©Ã©e.');
                this.actionLoading.set(false);
                this.loadDemande();
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors de l\'approbation';
                this.error.set(errorMessage);
                this.actionLoading.set(false);
            }
        });
    }

    rejeter() {
        if (!this.motifRejet.trim()) return;

        this.actionLoading.set(true);
        this.demandeService.rejeter(this.id(), this.motifRejet).subscribe({
            next: () => {
                this.actionSuccess.set('Demande rejetÃ©e.');
                this.showRejectModal.set(false);
                this.actionLoading.set(false);
                this.loadDemande();
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du rejet';
                this.error.set(errorMessage);
                this.actionLoading.set(false);
            }
        });
    }

    marquerDocsIncomplets() {
        if (!this.commentaireDocuments.trim()) return;

        this.actionLoading.set(true);
        this.demandeService.marquerDocumentsIncomplets(this.id(), this.commentaireDocuments).subscribe({
            next: () => {
                this.actionSuccess.set('Demande marquÃ©e comme documents incomplets.');
                this.showDocsIncompletsModal.set(false);
                this.actionLoading.set(false);
                this.loadDemande();
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du marquage des documents';
                this.error.set(errorMessage);
                this.actionLoading.set(false);
            }
        });
    }

    getStatutLabel(statut: string): string {
        return STATUT_LABELS[statut as StatutDemande] || statut;
    }

    getStatutColor(statut: string): string {
        return STATUT_COLORS[statut as StatutDemande] || 'bg-gray-100 text-gray-800';
    }

    getTypeLabel(type: string | undefined): string {
        if (!type) return '-';
        return TYPE_MUTUELLE_LABELS[type as TypeMutuelle] || type;
    }

    getDomaineActiviteLabel(): string {
        const demande = this.demande();
        if (!demande || !demande.domaineActivite) {
            return '';
        }
        return DOMAINE_ACTIVITE_LABELS[demande.domaineActivite] || demande.domaineActivite;
    }

    getDomaineActiviteLabelValue(value: string | undefined): string {
        if (!value) return '-';
        return (this.domaineActiviteLabels as any)[value] || value;
    }

    getDocTypeLabel(type: string): string {
        return TYPE_DOCUMENT_LABELS[type as TypeDocument] || type;
    }

    formatFileSize(bytes: number): string {
        if (bytes < 1024) return bytes + ' o';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' Ko';
        return (bytes / 1048576).toFixed(1) + ' Mo';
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
                const errorMessage = err.error?.message || 'Erreur lors du chargement du document';
                this.error.set(errorMessage);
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
                const errorMessage = err.error?.message || 'Erreur lors du tÃ©lÃ©chargement du document';
                this.error.set(errorMessage);
                this.cdr.detectChanges();
            }
        });
    }

    openPdfInNewTab() {
        if (this.pdfUrl) {
            window.open(this.pdfUrl, '_blank');
        }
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

    ngOnDestroy() {
        // LibÃ©rer l'URL object lors de la destruction du composant
        if (this.pdfUrl) {
            URL.revokeObjectURL(this.pdfUrl);
        }
        if (this.memberCasierPdfUrl) {
            URL.revokeObjectURL(this.memberCasierPdfUrl);
        }
    }
}

