/**
 * Modèle : Utilisateur
 * Gestion des utilisateurs du système
 */
export interface User {
  id: string;
  keycloakUserId?: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  actif: boolean;
  roleId: string;
  role?: Role;
  mutuelleId?: string;
  mutuelleName?: string;
  matricule?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Modèle : Rôle
 * Définition des rôles utilisateurs
 */
export interface Role {
  id: string;
  nom: string;
  description?: string;
  actif: boolean;
  permissions?: Permission[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Modèle : Permission
 * Définition des permissions système
 */
export interface Permission {
  id: string;
  code: string;
  libelle: string;
  description?: string;
  module: string;
  action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'EXECUTE';
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Table d'association : RolePermissions
 */
export interface RolePermission {
  roleId: string;
  permissionId: string;
  createdAt: Date;
}

/**
 * DTO pour la création d'un utilisateur
 */
export interface CreateUserDto {
  keycloakUserId?: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  actif: boolean;
  roleId: string;
  mutuelleId?: string;
  matricule?: string;
}

/**
 * DTO pour la mise à jour d'un utilisateur
 */
export interface UpdateUserDto extends Partial<CreateUserDto> {}

/**
 * DTO pour la création d'un rôle
 */
export interface CreateRoleDto {
  nom: string;
  description?: string;
  actif: boolean;
  permissionIds?: string[];
}

/**
 * DTO pour la mise à jour d'un rôle
 */
export interface UpdateRoleDto extends Partial<CreateRoleDto> {}

/**
 * DTO pour la création d'une permission
 */
export interface CreatePermissionDto {
  code: string;
  libelle: string;
  description?: string;
  module: string;
  action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'EXECUTE';
  actif: boolean;
}

/**
 * DTO pour la mise à jour d'une permission
 */
export interface UpdatePermissionDto extends Partial<CreatePermissionDto> {}
