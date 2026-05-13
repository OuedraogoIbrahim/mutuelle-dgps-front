export interface LoginRequest {
    email: string;
    password: string;
}

export interface User {
    id: string;
    username: string;
    email: string;
    nom: string;
    prenom: string;
    telephone: string | null;
    photoUrl: string | null;
    role: {
        id: string;
        nom: string;
        description: string;
        actif: boolean;
    };
    statut: 'ACTIF' | 'INACTIF' | 'SUSPENDU';
    mutuelleId: string | null;
    mutuelleNom: string | null;
    mutuelleCode: string | null;
    centreSanteId: string | null;
    centreSanteNom: string | null;
    centreSanteCode: string | null;
    federationId: string | null;
    unionId: string | null;
    structureAppuiId: string | null;
    derniereConnexion: string | null;
    dateCreationCompte: string;
    emailVerifie: boolean;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string | null;
    tokenType: string;
    expiresIn: number;
    expiresAt: string;
    user: User;
}

export type AuthType = 'federation' | 'union' | 'structure';
