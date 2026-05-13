export interface Federation {
    id?: string;
    code: string;
    nom: string;
    zone: string;
    active: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface Union {
    id?: string;
    code: string;
    nom: string;
    federationId: string;
    federation?: Federation;
    active: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateFederationRequest {
    code: string;
    nom: string;
    zone: string;
    active: boolean;
}

export interface UpdateFederationRequest extends CreateFederationRequest {
    id: string;
}

export interface CreateUnionRequest {
    code: string;
    nom: string;
    federationId: string;
    active: boolean;
}

export interface UpdateUnionRequest extends CreateUnionRequest {
    id: string;
}
