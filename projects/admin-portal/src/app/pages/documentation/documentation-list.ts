import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DocumentationService, Document, TypeDocument, StatutDocument, CategorieDocumentation } from '@mutuelle/core';

@Component({
  selector: 'app-documentation-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './documentation-list.html',
  styleUrl: './documentation-list.css'
})
export class DocumentationListComponent implements OnInit {
  private documentationService = inject(DocumentationService);

  documents: Document[] = [];
  filteredDocuments: Document[] = [];
  categories: CategorieDocumentation[] = [];
  
  // Filtres
  searchTerm = '';
  selectedCategorie = '';
  selectedType = '';
  selectedStatut = '';

  // États
  loading = false;
  error = '';

  ngOnInit() {
    this.loadCategories();
    this.loadDocuments();
  }

  loadCategories() {
    this.documentationService.getAllCategories().subscribe({
      next: (categories) => this.categories = categories,
      error: (err) => console.error('Erreur chargement catégories:', err)
    });
  }

  loadDocuments() {
    this.loading = true;
    this.documentationService.getAllDocuments().subscribe({
      next: (documents) => {
        this.documents = documents;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des documents';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.filteredDocuments = this.documents.filter(doc => {
      const matchesSearch = !this.searchTerm || 
        doc.titre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        doc.description?.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesCategorie = !this.selectedCategorie || doc.categorie_id === this.selectedCategorie;
      const matchesType = !this.selectedType || doc.type_document === this.selectedType;
      const matchesStatut = !this.selectedStatut || doc.statut === this.selectedStatut;
      
      return matchesSearch && matchesCategorie && matchesType && matchesStatut;
    });
  }

  deleteDocument(id: string) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
      this.documentationService.deleteDocument(id).subscribe({
        next: () => this.loadDocuments(),
        error: (err) => alert('Erreur lors de la suppression')
      });
    }
  }

  publishDocument(id: string) {
    this.documentationService.publishDocument(id).subscribe({
      next: () => this.loadDocuments(),
      error: (err) => alert('Erreur lors de la publication')
    });
  }

  archiveDocument(id: string) {
    if (confirm('Archiver ce document ?')) {
      this.documentationService.archiveDocument(id).subscribe({
        next: () => this.loadDocuments(),
        error: (err) => alert('Erreur lors de l\'archivage')
      });
    }
  }

  getCategorieNom(categorieId: string): string {
    const categorie = this.categories.find(c => c.id === categorieId);
    return categorie?.nom || '-';
  }

  getTypeLabel(type: TypeDocument): string {
    const labels: Record<TypeDocument, string> = {
      [TypeDocument.GUIDE]: 'Guide',
      [TypeDocument.MANUEL]: 'Manuel',
      [TypeDocument.FORMULAIRE]: 'Formulaire',
      [TypeDocument.REGLEMENT]: 'Règlement',
      [TypeDocument.AUTRE]: 'Autre'
    };
    return labels[type];
  }

  getTypeClass(type: TypeDocument): string {
    const classes: Record<TypeDocument, string> = {
      [TypeDocument.GUIDE]: 'bg-blue-100 text-blue-700',
      [TypeDocument.MANUEL]: 'bg-purple-100 text-purple-700',
      [TypeDocument.FORMULAIRE]: 'bg-green-100 text-green-700',
      [TypeDocument.REGLEMENT]: 'bg-orange-100 text-orange-700',
      [TypeDocument.AUTRE]: 'bg-slate-100 text-slate-700'
    };
    return classes[type];
  }

  getStatutLabel(statut: StatutDocument): string {
    const labels: Record<StatutDocument, string> = {
      [StatutDocument.BROUILLON]: 'Brouillon',
      [StatutDocument.PUBLIE]: 'Publié',
      [StatutDocument.ARCHIVE]: 'Archivé'
    };
    return labels[statut];
  }

  getStatutClass(statut: StatutDocument): string {
    const classes: Record<StatutDocument, string> = {
      [StatutDocument.BROUILLON]: 'bg-yellow-100 text-yellow-700',
      [StatutDocument.PUBLIE]: 'bg-green-100 text-green-700',
      [StatutDocument.ARCHIVE]: 'bg-slate-100 text-slate-700'
    };
    return classes[statut];
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}
