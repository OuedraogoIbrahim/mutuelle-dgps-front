export interface Role {
  id: string;
  nom: string;
  description: string;
  actif?: boolean;
}

export interface CreateRoleDto {
  nom: string;
  description: string;
}

export interface UpdateRoleDto {
  nom?: string;
  description?: string;
  actif?: boolean;
}
