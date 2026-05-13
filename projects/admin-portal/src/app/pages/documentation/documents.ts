import { Component, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DocumentService } from '../../services/document.service';
import { AuthService } from '../../services/auth.service';
import { Document, StatutDocument } from '../../models/document.models';

@Component({
    selector: 'app-documents',
    templateUrl: './documents.html',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule]
})
export class DocumentsComponent implements OnInit {
    documents = signal<Document[]>([]);
    filteredDocuments = signal<Document[]>([]);
    loading = signal(false);
    error = signal('');
    
    searchTerm = signal('');
    statutFilter = signal<StatutDocument | 'ALL'>('ALL');
    
    currentUser: any = null;
    
    showDeleteModal = signal(false);
    showStatusModal = signal(false);
    showDetailsModal = signal(false);
    showEditModal = signal(false);
    selectedDocument = signal<Document | null>(null);
    selectedAction = signal<'publier' | 'archiver' | 'brouillon' | null>(null);
    
    deleting = signal(false);
    changingStatus = signal(false);
    editForm = signal({
        titre: '',
        description: ''
    });

    private documentService = inject(DocumentService);
    private authService = inject(AuthService);
    private cdr = inject(ChangeDetectorRef);

    ngOnInit() {
        this.authService.currentUser$.subscribe(user => {
            this.currentUser = user;
        });
        this.loadDocuments();
    }

    loadDocuments() {
        this.loading.set(true);
        this.error.set('');

        this.documentService.getAllDocuments().subscribe({
            next: (documents) => {
                this.documents.set(documents);
                this.applyFilters();
                this.loading.set(false);
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error.set('Impossible de charger les documents.');
                this.loading.set(false);
                this.cdr.detectChanges();
            }
        });
    }

    applyFilters() {
        let filtered = this.documents();

        // Filtre par statut
        if (this.statutFilter() !== 'ALL') {
            filtered = filtered.filter(doc => doc.statut === this.statutFilter());
        }

        // Filtre par recherche
        const search = this.searchTerm().toLowerCase().trim();
        if (search) {
            filtered = filtered.filter(doc =>
                doc.titre.toLowerCase().includes(search) ||
                doc.description?.toLowerCase().includes(search)
            );
        }

        this.filteredDocuments.set(filtered);
        this.cdr.detectChanges();
    }

    onSearchChange(value: string) {
        this.searchTerm.set(value);
        this.applyFilters();
    }

    onStatutFilterChange(value: string) {
        this.statutFilter.set(value as StatutDocument | 'ALL');
        this.applyFilters();
    }

    clearFilters() {
        this.searchTerm.set('');
        this.statutFilter.set('ALL');
        this.applyFilters();
    }

    openStatusModal(document: Document, action: 'publier' | 'archiver' | 'brouillon') {
        this.selectedDocument.set(document);
        this.selectedAction.set(action);
        this.showStatusModal.set(true);
    }

    closeStatusModal() {
        this.showStatusModal.set(false);
        this.selectedDocument.set(null);
        this.selectedAction.set(null);
    }

    confirmChangeStatus() {
        const document = this.selectedDocument();
        const action = this.selectedAction();
        
        if (!document || !action) return;

        this.changingStatus.set(true);
        let request$;

        switch (action) {
            case 'publier':
                request$ = this.documentService.publierDocument(document.id);
                break;
            case 'archiver':
                request$ = this.documentService.archiverDocument(document.id);
                break;
            case 'brouillon':
                request$ = this.documentService.mettreEnBrouillon(document.id);
                break;
            default:
                return;
        }

        request$.subscribe({
            next: () => {
                this.changingStatus.set(false);
                this.closeStatusModal();
                this.loadDocuments();
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error.set('Erreur lors du changement de statut');
                this.changingStatus.set(false);
                this.cdr.detectChanges();
            }
        });
    }

    openDeleteModal(document: Document) {
        this.selectedDocument.set(document);
        this.showDeleteModal.set(true);
    }

    closeDeleteModal() {
        this.showDeleteModal.set(false);
        this.selectedDocument.set(null);
    }

    openDetailsModal(document: Document) {
        this.selectedDocument.set(document);
        this.showDetailsModal.set(true);
    }

    closeDetailsModal() {
        this.showDetailsModal.set(false);
        this.selectedDocument.set(null);
    }

    openEditModal(document: Document) {
        this.selectedDocument.set(document);
        this.editForm.set({
            titre: document.titre,
            description: document.description || ''
        });
        this.showEditModal.set(true);
    }

    closeEditModal() {
        this.showEditModal.set(false);
        this.selectedDocument.set(null);
        this.editForm.set({ titre: '', description: '' });
    }

    confirmEdit() {
        const document = this.selectedDocument();
        if (!document) return;

        const formData = new FormData();
        formData.append('titre', this.editForm().titre);
        formData.append('description', this.editForm().description);

        this.documentService.updateDocument(document.id, formData).subscribe({
            next: () => {
                this.closeEditModal();
                this.loadDocuments();
            },
            error: (error) => {
                alert('Erreur lors de la mise Ã  jour du document');
            }
        });
    }

    confirmDelete() {
        const document = this.selectedDocument();
        if (!document) return;

        this.deleting.set(true);

        this.documentService.deleteDocument(document.id).subscribe({
            next: () => {
                this.deleting.set(false);
                this.closeDeleteModal();
                this.loadDocuments();
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error.set('Erreur lors de la suppression du document');
                this.deleting.set(false);
                this.cdr.detectChanges();
            }
        });
    }

    downloadDocument(document: Document) {
        // Utiliser l'ID au lieu du cheminFichier pour Ã©viter les problÃ¨mes avec les URLs complÃ¨tes en prod
        this.documentService.triggerDownload(document.id, document.nomFichierOriginal);
    }

    formatFileSize(bytes: number): string {
        return this.documentService.formatFileSize(bytes);
    }

    getStatutBadgeClass(statut: StatutDocument): string {
        switch (statut) {
            case 'PUBLIE':
                return 'bg-green-100 text-green-800';
            case 'BROUILLON':
                return 'bg-orange-100 text-orange-800';
            case 'ARCHIVE':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }

    getStatutLabel(statut: StatutDocument): string {
        switch (statut) {
            case 'PUBLIE':
                return 'PubliÃ©';
            case 'BROUILLON':
                return 'Brouillon';
            case 'ARCHIVE':
                return 'ArchivÃ©';
            default:
                return statut;
        }
    }

    getFileIcon(typeFichier: string): string {
        if (typeFichier.includes('pdf')) return 'file-text';
        if (typeFichier.includes('word') || typeFichier.includes('document')) return 'file-text';
        if (typeFichier.includes('excel') || typeFichier.includes('sheet')) return 'file-spreadsheet';
        if (typeFichier.includes('image') || typeFichier.includes('png') || typeFichier.includes('jpg')) return 'image';
        return 'file';
    }
}

