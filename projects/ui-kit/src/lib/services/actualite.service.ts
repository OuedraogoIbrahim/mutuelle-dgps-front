import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { 
  Actualite, 
  CategorieActualite, 
  StatutActualite,
  CreateActualiteDto,
  UpdateActualiteDto,
  FichierActualite
} from '../models/actualite.model';

@Injectable({
  providedIn: 'root'
})
export class ActualiteService {
  private actualites: Actualite[] = [
    {
      id: '1',
      titre: 'Lancement de la campagne de cotisation 2026',
      slug: 'lancement-campagne-cotisation-2026',
      resume: 'La nouvelle campagne de cotisation débute le 1er février 2026',
      contenu: '<p>Nous avons le plaisir de vous annoncer le lancement de la campagne de cotisation pour l\'année 2026...</p>',
      image_principale: '/assets/images/campagne-2026.jpg',
      categorie: CategorieActualite.ACTUALITE,
      statut: StatutActualite.PUBLIE,
      date_publication: new Date('2026-01-15'),
      auteur_id: 'user-1',
      visible_web: true,
      visible_mobile: true,
      created_at: new Date('2026-01-10'),
      updated_at: new Date('2026-01-10')
    },
    {
      id: '2',
      titre: 'Assemblée Générale - 20 Mars 2026',
      slug: 'assemblee-generale-mars-2026',
      resume: 'Invitation à l\'assemblée générale annuelle des mutuelles',
      contenu: '<p>L\'assemblée générale annuelle se tiendra le 20 mars 2026 à Ouagadougou...</p>',
      categorie: CategorieActualite.EVENEMENT,
      statut: StatutActualite.PUBLIE,
      date_publication: new Date('2026-01-12'),
      auteur_id: 'user-1',
      visible_web: true,
      visible_mobile: true,
      created_at: new Date('2026-01-08'),
      updated_at: new Date('2026-01-12')
    },
    {
      id: '3',
      titre: 'Nouvelle convention avec les pharmacies',
      slug: 'nouvelle-convention-pharmacies',
      resume: 'Extension du réseau de pharmacies partenaires',
      contenu: '<p>15 nouvelles pharmacies rejoignent notre réseau de partenaires...</p>',
      categorie: CategorieActualite.INFO,
      statut: StatutActualite.PUBLIE,
      date_publication: new Date('2026-01-18'),
      auteur_id: 'user-1',
      visible_web: true,
      visible_mobile: false,
      created_at: new Date('2026-01-17'),
      updated_at: new Date('2026-01-18')
    }
  ];

  private fichiers: FichierActualite[] = [];

  constructor() {}

  getAll(): Observable<Actualite[]> {
    return of(this.actualites).pipe(delay(300));
  }

  getById(id: string): Observable<Actualite | undefined> {
    return of(this.actualites.find(a => a.id === id)).pipe(delay(200));
  }

  getBySlug(slug: string): Observable<Actualite | undefined> {
    return of(this.actualites.find(a => a.slug === slug)).pipe(delay(200));
  }

  create(dto: CreateActualiteDto): Observable<Actualite> {
    const newActualite: Actualite = {
      id: `actu-${Date.now()}`,
      ...dto,
      slug: this.generateSlug(dto.titre),
      created_at: new Date(),
      updated_at: new Date()
    };
    this.actualites.unshift(newActualite);
    return of(newActualite).pipe(delay(300));
  }

  update(id: string, dto: UpdateActualiteDto): Observable<Actualite> {
    const index = this.actualites.findIndex(a => a.id === id);
    if (index !== -1) {
      this.actualites[index] = {
        ...this.actualites[index],
        ...dto,
        slug: dto.titre ? this.generateSlug(dto.titre) : this.actualites[index].slug,
        updated_at: new Date()
      };
      return of(this.actualites[index]).pipe(delay(300));
    }
    throw new Error('Actualité non trouvée');
  }

  delete(id: string): Observable<void> {
    this.actualites = this.actualites.filter(a => a.id !== id);
    return of(void 0).pipe(delay(200));
  }

  publish(id: string): Observable<Actualite> {
    return this.update(id, { 
      statut: StatutActualite.PUBLIE,
      date_publication: new Date()
    });
  }

  archive(id: string): Observable<Actualite> {
    return this.update(id, { statut: StatutActualite.ARCHIVE });
  }

  getFichiers(actualiteId: string): Observable<FichierActualite[]> {
    return of(this.fichiers.filter(f => f.actualite_id === actualiteId)).pipe(delay(200));
  }

  uploadFichier(actualiteId: string, file: File): Observable<FichierActualite> {
    const newFichier: FichierActualite = {
      id: `fichier-${Date.now()}`,
      actualite_id: actualiteId,
      nom_fichier: file.name,
      url_fichier: `/uploads/actualites/${actualiteId}/${file.name}`,
      type_fichier: file.type,
      taille_fichier: file.size,
      ordre_affichage: this.fichiers.filter(f => f.actualite_id === actualiteId).length,
      uploaded_at: new Date()
    };
    this.fichiers.push(newFichier);
    return of(newFichier).pipe(delay(500));
  }

  deleteFichier(id: string): Observable<void> {
    this.fichiers = this.fichiers.filter(f => f.id !== id);
    return of(void 0).pipe(delay(200));
  }

  private generateSlug(titre: string): string {
    return titre
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
