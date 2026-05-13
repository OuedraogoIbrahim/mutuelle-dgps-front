export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    user: User;
}

export interface User {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    username: string;
    telephone: string;
    role: Role;
    centreSanteId?: string;
    centreSante?: CentreSante;
    statut: string;
}

export interface Role {
    id: string;
    nom: string;
    description?: string;
}

export interface CentreSante {
    id: string;
    nom: string;
    code: string;
    type: string;
    statut: string;
}
