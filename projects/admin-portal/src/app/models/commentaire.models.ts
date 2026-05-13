export interface Commentaire {
    id: string;
    contenu: string;
    estPrive: boolean;
    estSynthese: boolean;
    auteur: {
        id: string;
        nom: string;
        prenom: string;
    };
    dateCreation: string;
    dateModification?: string | null;
}

export interface CommentaireRequest {
    contenu: string;
    estPrive?: boolean; // Par défaut false
}

export interface Synthese {
    id: string;
    contenu: string;
    estPrive: boolean;
    estSynthese: boolean;
    auteur: {
        id: string;
        nom: string;
        prenom: string;
    };
    dateCreation: string;
    dateModification?: string | null;
}

export interface SyntheseRequest {
    contenu: string;
}
