// Models for Profile API responses and requests

export interface ProfileResponse {
  id: string;
  username: string;
  email: string;
  nom: string;
  prenom: string;
  telephone: string | null;
  photoUrl: string | null;
  role: RoleInfo;
  mutuelle: MutuelleInfo | null;
  centreSante: CentreSanteInfo | null;
  statut: 'ACTIF' | 'INACTIF';
  derniereConnexion: string; // ISO 8601 date
  dateCreationCompte: string; // ISO 8601 date
  emailVerifie: boolean;
}

export interface RoleInfo {
  id: string;
  nom: string;
  description: string;
}

export interface MutuelleInfo {
  id: string;
  nom: string;
  code: string;
  sigle: string;
}

export interface CentreSanteInfo {
  id: string;
  nom: string;
  code: string;
}

export interface UpdateProfileRequest {
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  photoUrl?: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ProfileApiResponse<T = ProfileResponse> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  field?: string;
}

export interface PasswordChangeResponse {
  success: boolean;
  message: string;
  error?: string;
}
