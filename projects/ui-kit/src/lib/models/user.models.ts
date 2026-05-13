export interface UserDto {
    id?: string; // UUID
    keycloakUserId?: string;
    nom: string;
    prenom: string;
    email: string;
    telephone?: string;
    actif?: boolean;
    doitChangerMotDePasse?: boolean;

    // References croisées
    mutuelleId?: string; // UUID
    referenceId?: string; // UUID - Pour Adhérent (ID table Adherent)
    adhesionId?: string; // UUID
    mutuelleName?: string;
    matricule?: string;
    typeUtilisateur?: TypeUtilisateur;

    // Relations
    roles?: RoleDto[];
    roleIds?: string[]; // UUIDs

    // Dates
    dateCreation?: string;
    dateModification?: string;
    dateDerniereConnexion?: string;
    dateChangementMotDePasse?: string;

    // Pour création uniquement
    password?: string;

    createdAt?: string;
    updatedAt?: string;
}

export enum TypeUtilisateur {
    ADHERENT = 'ADHERENT',
    GESTIONNAIRE_MUTUELLE = 'GESTIONNAIRE_MUTUELLE',
    GESTIONNAIRE_SANTE = 'GESTIONNAIRE_SANTE',
    ADMIN_SYSTEME = 'ADMIN_SYSTEME'
}

export enum RoleCode {
    ADHERENT = 'ADHERENT',
    GEST_MUTUELLE = 'GEST_MUTUELLE',
    GEST_SANTE = 'GEST_SANTE',
    SUPER_ADMIN = 'SUPER_ADMIN'
}

export interface RoleDto {
    id?: string; // UUID
    code: RoleCode;
    libelle: string;
    description?: string;
    actif?: boolean;
    permissions?: PermissionDto[];
    permissionIds?: string[]; // For create/update
    createdAt?: string;
    updatedAt?: string;
}

export interface PermissionDto {
    id?: string; // UUID
    code: string;
    libelle: string;
    description?: string;
    categorie: PermissionCategory;
    actif?: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export enum PermissionCategory {
    USER_MANAGEMENT = 'USER_MANAGEMENT',
    ROLE_MANAGEMENT = 'ROLE_MANAGEMENT',
    PERMISSION_MANAGEMENT = 'PERMISSION_MANAGEMENT',
    SYSTEM_ADMINISTRATION = 'SYSTEM_ADMINISTRATION'
}

export interface Page<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first?: boolean;
    last?: boolean;
}
