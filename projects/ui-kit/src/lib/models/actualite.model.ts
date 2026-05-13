export enum CategorieActualite {
  ACTUALITE = 'ACTUALITE',
  EVENEMENT = 'EVENEMENT',
  ANNONCE = 'ANNONCE',
  INFO = 'INFO'
}

export enum StatutActualite {
  BROUILLON = 'BROUILLON',
  PUBLIE = 'PUBLIE',
  ARCHIVE = 'ARCHIVE'
}

export interface Actualite {
  id: string;
  titre: string;
  slug: string;
  resume?: string;
  contenu: string;
  image_principale?: string;
  categorie: CategorieActualite;
  statut: StatutActualite;
  date_publication?: Date;
  date_expiration?: Date;
  auteur_id?: string;
  visible_web: boolean;
  visible_mobile: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface FichierActualite {
  id: string;
  actualite_id: string;
  nom_fichier: string;
  url_fichier: string;
  type_fichier?: string;
  taille_fichier?: number;
  ordre_affichage: number;
  uploaded_at: Date;
}

export interface CreateActualiteDto {
  titre: string;
  resume?: string;
  contenu: string;
  image_principale?: string;
  categorie: CategorieActualite;
  statut: StatutActualite;
  date_publication?: Date;
  date_expiration?: Date;
  visible_web: boolean;
  visible_mobile: boolean;
}

export interface UpdateActualiteDto extends Partial<CreateActualiteDto> {}
