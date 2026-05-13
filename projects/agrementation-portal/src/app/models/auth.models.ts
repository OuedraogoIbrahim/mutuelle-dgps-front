export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    refreshToken: string | null;
    expiresIn: number;
    user: User;
}

export interface User {
    id: string;
    username: string;
    email: string;
    nom: string;
    prenom: string;
    role: Role;
    mutuelleId: string | null;
    centreSanteId: string | null;
    statut: 'ACTIF' | 'INACTIF' | 'SUSPENDU';
}

export interface Role {
    id: string;
    nom: string;
    description?: string;
    actif: boolean;
}
