import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import {
  CategorieDocumentation,
  Document,
  VersionDocument,
  TelechargementDocument,
  CreateCategorieDto,
  UpdateCategorieDto,
  CreateDocumentDto,
  UpdateDocumentDto,
  TypeDocument,
  StatutDocument
} from '../models/documentation.model';

@Injectable({
  providedIn: 'root'
})
export class DocumentationService {
  private categories: CategorieDocumentation[] = [
    {
      id: 'cat-1',
      nom: 'Guides d\'utilisation',
      slug: 'guides-utilisation',
      description: 'Guides pratiques pour utiliser la plateforme',
      parent_id: undefined,
      icone: 'book-open',
      couleur: '#3B82F6',
      ordre: 1,
      actif: true,
      visible_web: true,
      visible_mobile: true,
      nombre_documents: 5,
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-01-15')
    },
    {
      id: 'cat-2',
      nom: 'Formulaires officiels',
      slug: 'formulaires-officiels',
      description: 'Formulaires administratifs à télécharger',
      parent_id: undefined,
      icone: 'file-text',
      couleur: '#10B981',
      ordre: 2,
      actif: true,
      visible_web: true,
      visible_mobile: true,
      nombre_documents: 8,
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-01-15')
    },
    {
      id: 'cat-3',
      nom: 'Règlements',
      slug: 'reglements',
      description: 'Textes réglementaires et statuts',
      parent_id: undefined,
      icone: 'scale',
      couleur: '#8B5CF6',
      ordre: 3,
      actif: true,
      visible_web: true,
      visible_mobile: true,
      nombre_documents: 3,
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-01-15')
    }
  ];

  private documents: Document[] = [
    {
      id: 'doc-1',
      titre: 'Guide de prise en main',
      slug: 'guide-prise-en-main',
      description: 'Guide complet pour démarrer avec la plateforme',
      categorie_id: 'cat-1',
      type_document: TypeDocument.GUIDE,
      fichier_url: '/documents/guide-prise-en-main.pdf',
      url_fichier: '/documents/guide-prise-en-main.pdf',
      nom_fichier: 'guide-prise-en-main.pdf',
      taille_fichier: 2548000,
      version_actuelle: '2.0',
      statut: StatutDocument.PUBLIE,
      visible_web: true,
      visible_mobile: true,
      auteur_id: 'user-1',
      date_publication: new Date('2024-01-20'),
      date_expiration: null,
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-02-10')
    },
    {
      id: 'doc-2',
      titre: 'Formulaire d\'adhésion',
      slug: 'formulaire-adhesion',
      description: 'Formulaire officiel pour l\'adhésion à une mutuelle',
      categorie_id: 'cat-2',
      type_document: TypeDocument.FORMULAIRE,
      fichier_url: '/documents/formulaire-adhesion.pdf',
      url_fichier: '/documents/formulaire-adhesion.pdf',
      nom_fichier: 'formulaire-adhesion.pdf',
      taille_fichier: 458000,
      version_actuelle: '1.5',
      statut: StatutDocument.PUBLIE,
      visible_web: true,
      visible_mobile: true,
      auteur_id: 'user-1',
      date_publication: new Date('2024-01-18'),
      date_expiration: null,
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-01-28')
    },
    {
      id: 'doc-3',
      titre: 'Règlement intérieur',
      slug: 'reglement-interieur',
      description: 'Règlement intérieur applicable aux mutuelles',
      categorie_id: 'cat-3',
      type_document: TypeDocument.REGLEMENT,
      fichier_url: '/documents/reglement-interieur.pdf',
      url_fichier: '/documents/reglement-interieur.pdf',
      nom_fichier: 'reglement-interieur.pdf',
      taille_fichier: 1250000,
      version_actuelle: '3.0',
      statut: StatutDocument.PUBLIE,
      visible_web: false,
      visible_mobile: true,
      auteur_id: 'user-2',
      date_publication: new Date('2024-02-01'),
      date_expiration: null,
      created_at: new Date('2024-01-20'),
      updated_at: new Date('2024-02-01')
    }
  ];

  private versions: VersionDocument[] = [];
  private telechargements: TelechargementDocument[] = [];

  // ===== CATEGORIES =====

  getAllCategories(): Observable<CategorieDocumentation[]> {
    return of(this.categories).pipe(delay(300));
  }

  getCategorieById(id: string): Observable<CategorieDocumentation | undefined> {
    const categorie = this.categories.find(c => c.id === id);
    return of(categorie).pipe(delay(200));
  }

  getCategorieBySlug(slug: string): Observable<CategorieDocumentation | undefined> {
    const categorie = this.categories.find(c => c.slug === slug);
    return of(categorie).pipe(delay(200));
  }

  getCategoriesTree(): Observable<CategorieDocumentation[]> {
    const rootCategories = this.categories.filter(c => !c.parent_id);
    return of(rootCategories).pipe(delay(300));
  }

  getSubCategories(parentId: string): Observable<CategorieDocumentation[]> {
    const subCategories = this.categories.filter(c => c.parent_id === parentId);
    return of(subCategories).pipe(delay(200));
  }

  createCategorie(dto: CreateCategorieDto): Observable<CategorieDocumentation> {
    const newCategorie: CategorieDocumentation = {
      id: `cat-${Date.now()}`,
      ...dto,
      slug: this.generateSlug(dto.nom),
      actif: true,
      nombre_documents: 0,
      created_at: new Date(),
      updated_at: new Date()
    };
    this.categories.push(newCategorie);
    return of(newCategorie).pipe(delay(500));
  }

  updateCategorie(id: string, dto: UpdateCategorieDto): Observable<CategorieDocumentation> {
    const index = this.categories.findIndex(c => c.id === id);
    if (index === -1) {
      return throwError(() => new Error('Catégorie non trouvée'));
    }
    
    this.categories[index] = {
      ...this.categories[index],
      ...dto,
      updated_at: new Date()
    };
    
    return of(this.categories[index]).pipe(delay(500));
  }

  deleteCategorie(id: string): Observable<void> {
    const index = this.categories.findIndex(c => c.id === id);
    if (index !== -1) {
      this.categories.splice(index, 1);
    }
    return of(void 0).pipe(delay(400));
  }

  // ===== DOCUMENTS =====

  getAllDocuments(): Observable<Document[]> {
    return of(this.documents).pipe(delay(300));
  }

  getDocumentById(id: string): Observable<Document | undefined> {
    const document = this.documents.find(d => d.id === id);
    return of(document).pipe(delay(200));
  }

  getDocumentBySlug(slug: string): Observable<Document | undefined> {
    const document = this.documents.find(d => d.slug === slug);
    return of(document).pipe(delay(200));
  }

  getDocumentsByCategorie(categorieId: string): Observable<Document[]> {
    const docs = this.documents.filter(d => d.categorie_id === categorieId);
    return of(docs).pipe(delay(300));
  }

  createDocument(dto: CreateDocumentDto, file?: File): Observable<Document> {
    const newDocument: Document = {
      id: `doc-${Date.now()}`,
      ...dto,
      slug: this.generateSlug(dto.titre),
      fichier_url: file ? `/documents/${file.name}` : dto.url_fichier,
      url_fichier: file ? `/documents/${file.name}` : dto.url_fichier,
      nom_fichier: file?.name || dto.nom_fichier,
      taille_fichier: file?.size || dto.taille_fichier || 0,
      version_actuelle: '1.0',
      visible_web: dto.visible_web,
      visible_mobile: dto.visible_mobile,
      created_at: new Date(),
      updated_at: new Date()
    };
    this.documents.push(newDocument);
    return of(newDocument).pipe(delay(500));
  }

  updateDocument(id: string, dto: UpdateDocumentDto): Observable<Document> {
    const index = this.documents.findIndex(d => d.id === id);
    if (index === -1) {
      return throwError(() => new Error('Document non trouvé'));
    }
    
    this.documents[index] = {
      ...this.documents[index],
      ...dto,
      updated_at: new Date()
    };
    
    return of(this.documents[index]).pipe(delay(500));
  }

  deleteDocument(id: string): Observable<void> {
    const index = this.documents.findIndex(d => d.id === id);
    if (index !== -1) {
      this.documents.splice(index, 1);
    }
    return of(void 0).pipe(delay(400));
  }

  publishDocument(id: string): Observable<Document> {
    const index = this.documents.findIndex(d => d.id === id);
    if (index === -1) {
      return throwError(() => new Error('Document non trouvé'));
    }
    
    this.documents[index].statut = StatutDocument.PUBLIE;
    this.documents[index].date_publication = new Date();
    this.documents[index].updated_at = new Date();
    
    return of(this.documents[index]).pipe(delay(400));
  }

  archiveDocument(id: string): Observable<Document> {
    const index = this.documents.findIndex(d => d.id === id);
    if (index === -1) {
      return throwError(() => new Error('Document non trouvé'));
    }
    
    this.documents[index].statut = StatutDocument.ARCHIVE;
    this.documents[index].updated_at = new Date();
    
    return of(this.documents[index]).pipe(delay(400));
  }

  // ===== VERSIONS =====

  getVersions(documentId: string): Observable<VersionDocument[]> {
    const versions = this.versions.filter(v => v.document_id === documentId);
    return of(versions).pipe(delay(200));
  }

  createVersion(documentId: string, file: File, commentaire?: string): Observable<VersionDocument> {
    const document = this.documents.find(d => d.id === documentId);
    if (!document) {
      return throwError(() => new Error('Document non trouvé'));
    }

    const currentVersion = parseFloat(document.version_actuelle || '1.0');
    const newVersionNumber = (currentVersion + 0.1).toFixed(1);

    const newVersion: VersionDocument = {
      id: `ver-${Date.now()}`,
      document_id: documentId,
      numero_version: newVersionNumber,
      url_fichier: `/documents/versions/${file.name}`,
      fichier_url: `/documents/versions/${file.name}`,
      nom_fichier: file.name,
      taille_fichier: file.size,
      commentaire: commentaire || '',
      auteur_id: 'user-1',
      created_at: new Date()
    };

    this.versions.push(newVersion);
    
    // Mise à jour du document
    const docIndex = this.documents.findIndex(d => d.id === documentId);
    if (docIndex !== -1) {
      this.documents[docIndex].version_actuelle = newVersionNumber;
      this.documents[docIndex].url_fichier = newVersion.url_fichier;
      this.documents[docIndex].fichier_url = newVersion.fichier_url;
      this.documents[docIndex].nom_fichier = newVersion.nom_fichier;
      this.documents[docIndex].taille_fichier = newVersion.taille_fichier;
      this.documents[docIndex].updated_at = new Date();
    }

    return of(newVersion).pipe(delay(500));
  }

  // ===== TELECHARGEMENTS =====

  trackDownload(documentId: string, utilisateurId?: string): Observable<TelechargementDocument> {
    const download: TelechargementDocument = {
      id: `dl-${Date.now()}`,
      document_id: documentId,
      utilisateur_id: utilisateurId,
      adresse_ip: '127.0.0.1',
      created_at: new Date()
    };
    this.telechargements.push(download);
    return of(download).pipe(delay(100));
  }

  getDownloadStats(documentId: string): Observable<{ total: number; parMois: any[] }> {
    const downloads = this.telechargements.filter(t => t.document_id === documentId);
    return of({
      total: downloads.length,
      parMois: []
    }).pipe(delay(200));
  }

  // ===== HELPERS =====

  private generateSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
