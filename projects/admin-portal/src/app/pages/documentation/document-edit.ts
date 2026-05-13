import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DocumentService } from '../../services/document.service';
import { Document } from '../../models/document.models';

@Component({
    selector: 'app-document-edit',
    templateUrl: './document-edit.html',
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class DocumentEditComponent implements OnInit {
    document = signal<Document | null>(null);
    loading = signal(true);
    saving = signal(false);
    error = signal('');

    titre = signal('');
    description = signal('');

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
                this.titre.set(doc.titre);
                this.description.set(doc.description || '');
                this.loading.set(false);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement du document');
                this.loading.set(false);
            }
        });
    }

    onSubmit() {
        const doc = this.document();
        if (!doc || !this.titre().trim()) {
            alert('Le titre est obligatoire');
            return;
        }

        this.saving.set(true);

        const formData = new FormData();
        formData.append('titre', this.titre().trim());
        formData.append('description', this.description().trim());

        this.documentService.updateDocument(doc.id, formData).subscribe({
            next: () => {
                this.saving.set(false);
                this.router.navigate(['/documentation', doc.id]);
            },
            error: (err) => {
                alert('Erreur lors de la mise Ã  jour du document');
                this.saving.set(false);
            }
        });
    }

    cancel() {
        const doc = this.document();
        if (doc) {
            this.router.navigate(['/documentation', doc.id]);
        } else {
            this.router.navigate(['/documentation']);
        }
    }

    formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
}

