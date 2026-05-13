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
    };
    statut: 'ACTIF' | 'INACTIF' | 'SUSPENDU';
    emailVerifie: boolean;
    centreSanteId: string | null;
    centreSanteNom: string | null;
    centreSanteCode: string | null;
    mutuelleId: string | null;
    mutuelleNom: string | null;
    mutuelleCode: string | null;
    unionId: string | null;
    federationId: string | null;
    structureAppuiId: string | null;
    dateCreationCompte: string;
    derniereConnexion: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateUserDto {
    username: string;
    email: string;
    nom: string;
    prenom: string;
    telephone?: string;
    roleId: string;
    password: string;
    mutuelleId?: string;
    centreSanteId?: string;
    unionId?: string;
    federationId?: string;
    structureAppuiId?: string;
}

export interface UpdateUserDto {
    nom?: string;
    prenom?: string;
    email?: string;
    username?: string;
    telephone?: string;
    role?: {
        id: string;
    };
    photoUrl?: string;
    mutuelleId?: string;
    centreSanteId?: string;
    unionId?: string;
    federationId?: string;
    structureAppuiId?: string;
}

export interface ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}
