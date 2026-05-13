export type StatutDocument = 'BROUILLON' | 'PUBLIE' | 'ARCHIVE';

export interface Document {
    id: string;
    titre: string;
    description: string | null;
    cheminFichier: string;
    nomFichierOriginal: string;
    typeFichier: string;
    tailleFichier: number;
    statut: StatutDocument;
    dateCreation: string;
    dateModification: string;
    creePar: string;
    modifiePar: string;
    createdAt?: string;
    updatedAt?: string;
    userId?: string;
}

export interface CreateDocumentDto {
    titre: string;
    description?: string;
    file: File;
    userId: string;
}

export interface UpdateDocumentDto {
    titre?: string;
    description?: string;
    userId: string;
}

export interface ChangeStatutDto {
    userId: string;
}
