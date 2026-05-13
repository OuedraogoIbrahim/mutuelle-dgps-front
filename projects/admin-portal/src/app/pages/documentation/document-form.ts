import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DocumentationService, CategorieDocumentation, Document, TypeDocument, StatutDocument, CreateDocumentDto } from '@mutuelle/core';

@Component({
  selector: 'app-document-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './document-form.html',
  styleUrl: './document-form.css'
})
export class DocumentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private documentationService = inject(DocumentationService);

  documentForm: FormGroup;
  categories: CategorieDocumentation[] = [];
  isEditMode = false;
  documentId: string | null = null;
  loading = false;
  error = '';
  selectedFile: File | null = null;
  filePreview: string = '';

  types = [
    { value: TypeDocument.GUIDE, label: 'Guide' },
    { value: TypeDocument.MANUEL, label: 'Manuel' },
    { value: TypeDocument.FORMULAIRE, label: 'Formulaire' },
    { value: TypeDocument.REGLEMENT, label: 'Règlement' },
    { value: TypeDocument.AUTRE, label: 'Autre' }
  ];

  statuts = [
    { value: StatutDocument.BROUILLON, label: 'Brouillon' },
    { value: StatutDocument.PUBLIE, label: 'Publié' },
    { value: StatutDocument.ARCHIVE, label: 'Archivé' }
  ];

  constructor() {
    this.documentForm = this.fb.group({
      titre: ['', [Validators.required, Validators.maxLength(255)]],
      description: ['', Validators.maxLength(1000)],
      categorie_id: ['', Validators.required],
      type_document: [TypeDocument.GUIDE, Validators.required],
      statut: [StatutDocument.BROUILLON, Validators.required],
      date_publication: [''],
      date_expiration: [''],
      visible_web: [true],
      visible_mobile: [true]
    });
  }

  ngOnInit() {
    this.loadCategories();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.documentId = id;
      this.loadDocument(id);
    }
  }

  loadCategories() {
    this.documentationService.getAllCategories().subscribe({
      next: (categories: CategorieDocumentation[]) => {
        this.categories = categories;
      },
      error: (err: any) => console.error('Erreur chargement catégories:', err)
    });
  }

  loadDocument(id: string) {
    this.loading = true;
    this.documentationService.getDocumentById(id).subscribe({
      next: (document: Document | undefined) => {
        if (document) {
          this.documentForm.patchValue({
            titre: document.titre,
            description: document.description,
            categorie_id: document.categorie_id,
            type_document: document.type_document,
            statut: document.statut,
            date_publication: document.date_publication ? this.formatDateForInput(document.date_publication) : '',
            date_expiration: document.date_expiration ? this.formatDateForInput(document.date_expiration) : '',
            visible_web: document.visible_web,
            visible_mobile: document.visible_mobile
          });
          if (document.url_fichier) {
            this.filePreview = document.nom_fichier;
          }
        }
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Document non trouvé';
        this.loading = false;
      }
    });
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      this.filePreview = this.selectedFile.name;
    }
  }

  removeFile() {
    this.selectedFile = null;
    this.filePreview = '';
  }

  onSubmit() {
    if (!this.documentForm.valid || (!this.selectedFile && !this.isEditMode)) {
      this.error = 'Veuillez remplir tous les champs requis et sélectionner un fichier';
      return;
    }

    this.loading = true;
    const formValue = this.documentForm.value;
    
    const dto: CreateDocumentDto = {
      titre: formValue.titre,
      description: formValue.description,
      categorie_id: formValue.categorie_id,
      type_document: formValue.type_document,
      nom_fichier: this.selectedFile?.name || this.filePreview,
      url_fichier: this.selectedFile ? `/documents/${this.selectedFile.name}` : '',
      type_fichier: this.selectedFile?.type,
      taille_fichier: this.selectedFile?.size,
      statut: formValue.statut,
      date_publication: formValue.date_publication ? new Date(formValue.date_publication) : undefined,
      date_expiration: formValue.date_expiration ? new Date(formValue.date_expiration) : null,
      visible_web: formValue.visible_web,
      visible_mobile: formValue.visible_mobile
    };

    if (this.isEditMode && this.documentId) {
      this.documentationService.updateDocument(this.documentId, dto).subscribe({
        next: () => {
          this.router.navigate(['/documentation']);
        },
        error: (err: any) => {
          this.error = 'Erreur lors de la mise à jour';
          this.loading = false;
        }
      });
    } else {
      this.documentationService.createDocument(dto, this.selectedFile || undefined).subscribe({
        next: () => {
          this.router.navigate(['/documentation']);
        },
        error: (err: any) => {
          this.error = 'Erreur lors de la création';
          this.loading = false;
        }
      });
    }
  }

  cancel() {
    this.router.navigate(['/documentation']);
  }

  formatDateForInput(date: Date): string {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}
