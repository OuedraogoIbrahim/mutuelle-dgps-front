import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DocumentService } from '../../services/document.service';
import { Document } from '../../models/document.models';
import { SafePipe } from '../../pipes/safe.pipe';

@Component({
    selector: 'app-document-show',
    templateUrl: './document-show.html',
    standalone: true,
    imports: [CommonModule, RouterLink, SafePipe]
})
export class DocumentShowComponent implements OnInit {
    document = signal<Document | null>(null);
    loading = signal(true);
    error = signal('');

    private documentService = inject(DocumentService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadDocument(id);
        }
    }

    loadDocument(id: string) {
        this.loading.set(true);
        this.documentService.getDocumentById(id).subscribe({
            next: (doc) => {
                this.document.set(doc);
                this.loading.set(false);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement du document');
                this.loading.set(false);
            }
        });
    }

    downloadDocument() {
        const doc = this.document();
        if (doc) {
            this.documentService.triggerDownload(doc.id, doc.nomFichierOriginal);
        }
    }

    formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    getStatutBadgeClass(statut: string): string {
        const baseClasses = 'px-3 py-1 rounded-full text-sm font-medium';
        switch (statut) {
            case 'PUBLIE':
                return `${baseClasses} bg-green-100 text-green-800`;
            case 'BROUILLON':
                return `${baseClasses} bg-orange-100 text-orange-800`;
            case 'ARCHIVE':
                return `${baseClasses} bg-gray-100 text-gray-800`;
            default:
                return baseClasses;
        }
    }

    getStatutLabel(statut: string): string {
        switch (statut) {
            case 'PUBLIE': return 'PubliÃ©';
            case 'BROUILLON': return 'Brouillon';
            case 'ARCHIVE': return 'ArchivÃ©';
            default: return statut;
        }
    }

    goBack() {
        this.router.navigate(['/documentation']);
    }
}

