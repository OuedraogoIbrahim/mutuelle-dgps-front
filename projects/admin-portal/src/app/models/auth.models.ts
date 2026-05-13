export interface LoginRequest {
  email: string;
  password: string;
}

export interface RoleDto {
  id: string;
  nom: string;
  description: string;
  actif: boolean;
}

export interface UserDto {
  id: string;
  username: string;
  email: string;
  nom: string;
  prenom: string;
  role: RoleDto;
  mutuelleId: string | null;
  centreSanteId: string | null;
  statut: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string | null;
  expiresIn: number;
  user: UserDto;
  tokenType: string;
}
