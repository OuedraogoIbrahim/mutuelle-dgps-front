export enum TypeDocument {
  GUIDE = 'GUIDE',
  MANUEL = 'MANUEL',
  FORMULAIRE = 'FORMULAIRE',
  REGLEMENT = 'REGLEMENT',
  AUTRE = 'AUTRE'
}

export enum StatutDocument {
  BROUILLON = 'BROUILLON',
  PUBLIE = 'PUBLIE',
  ARCHIVE = 'ARCHIVE'
}

export interface CategorieDocumentation {
  id: string;
  nom: string;
  slug: string;
  description?: string;
  icone?: string;
  couleur?: string;
  parent_id?: string | undefined;
  ordre: number;
  actif: boolean;
  visible_web: boolean;
  visible_mobile: boolean;
  nombre_documents?: number;
  created_at: Date;
  updated_at: Date;
}

export interface Document {
  id: string;
  titre: string;
  slug: string;
  description?: string;
  categorie_id: string;
  type_document: TypeDocument;
  nom_fichier: string;
  url_fichier: string;
  fichier_url?: string;
  type_fichier?: string;
  taille_fichier?: number;
  version?: string;
  version_actuelle?: string;
  statut: StatutDocument;
  date_publication?: Date;
  date_expiration?: Date | null;
  auteur_id?: string;
  visible_web: boolean;
  visible_mobile: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface VersionDocument {
  id: string;
  document_id: string;
  numero_version: string;
  version?: string;
  nom_fichier: string;
  url_fichier: string;
  fichier_url?: string;
  taille_fichier?: number;
  commentaire?: string;
  uploaded_by?: string;
  auteur_id?: string;
  uploaded_at?: Date;
  created_at: Date;
}

export interface TelechargementDocument {
  id: string;
  document_id: string;
  utilisateur_id?: string;
  user_id?: string;
  adherent_id?: string;
  adresse_ip?: string;
  ip_address?: string;
  user_agent?: string;
  date_telechargement?: Date;
  created_at: Date;
}

export interface CreateCategorieDocumentationDto {
  nom: string;
  description?: string;
  icone?: string;
  couleur?: string;
  parent_id?: string;
  ordre: number;
  visible_web: boolean;
  visible_mobile: boolean;
}

export interface UpdateCategorieDocumentationDto extends Partial<CreateCategorieDocumentationDto> {}

export type CreateCategorieDto = CreateCategorieDocumentationDto;
export type UpdateCategorieDto = UpdateCategorieDocumentationDto;

export interface CreateDocumentDto {
  titre: string;
  description?: string;
  categorie_id: string;
  type_document: TypeDocument;
  nom_fichier: string;
  url_fichier: string;
  type_fichier?: string;
  taille_fichier?: number;
  version?: string;
  statut: StatutDocument;
  date_publication?: Date;
  date_expiration?: Date | null;
  auteur_id?: string;
  visible_web: boolean;
  visible_mobile: boolean;
}

export interface UpdateDocumentDto extends Partial<CreateDocumentDto> {}
