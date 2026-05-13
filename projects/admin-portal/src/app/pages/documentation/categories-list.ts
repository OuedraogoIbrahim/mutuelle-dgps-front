import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DocumentationService, CategorieDocumentation, CreateCategorieDto } from '@mutuelle/core';

@Component({
  selector: 'app-categories-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './categories-list.html',
  styleUrl: './categories-list.css'
})
export class CategoriesListComponent implements OnInit {
  private documentationService = inject(DocumentationService);
  private fb = inject(FormBuilder);

  categories: CategorieDocumentation[] = [];
  showModal = false;
  editingId: string | null = null;
  categorieForm: FormGroup;

  // États
  loading = false;
  error = '';

  constructor() {
    this.categorieForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', Validators.maxLength(500)],
      icone: ['book-open'],
      couleur: ['#3B82F6'],
      ordre: [1, Validators.required],
      visible_web: [true],
      visible_mobile: [true]
    });
  }

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.loading = true;
    this.documentationService.getAllCategories().subscribe({
      next: (categories: CategorieDocumentation[]) => {
        this.categories = categories;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement des catégories';
        this.loading = false;
      }
    });
  }

  openCreateModal() {
    this.editingId = null;
    this.categorieForm.reset({
      icone: 'book-open',
      couleur: '#3B82F6',
      ordre: this.categories.length + 1,
      visible_web: true,
      visible_mobile: true
    });
    this.showModal = true;
  }

  openEditModal(categorie: CategorieDocumentation) {
    this.editingId = categorie.id;
    this.categorieForm.patchValue(categorie);
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingId = null;
    this.categorieForm.reset();
  }

  onSubmit() {
    if (!this.categorieForm.valid) return;

    const dto: CreateCategorieDto = this.categorieForm.value;

    if (this.editingId) {
      this.documentationService.updateCategorie(this.editingId, dto).subscribe({
        next: () => {
          this.loadCategories();
          this.closeModal();
        },
        error: (err: any) => alert('Erreur lors de la mise à jour')
      });
    } else {
      this.documentationService.createCategorie(dto).subscribe({
        next: () => {
          this.loadCategories();
          this.closeModal();
        },
        error: (err: any) => alert('Erreur lors de la création')
      });
    }
  }

  deleteCategorie(id: string) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      this.documentationService.deleteCategorie(id).subscribe({
        next: () => this.loadCategories(),
        error: (err: any) => alert('Erreur lors de la suppression')
      });
    }
  }

  getIcones(): string[] {
    return ['book-open', 'file-text', 'folder', 'scale', 'shield', 'briefcase', 'archive'];
  }
}
