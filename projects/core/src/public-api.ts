/*
 * Public API Surface of core
 */

export * from './lib/services/api';
export * from './lib/services/auth';
export { API_CONFIG } from './lib/services/auth';
export * from './lib/guards/auth.guard';
export * from './lib/guards/login.guard';

// Interceptors
export * from './lib/interceptors/session-expiration.interceptor';

// Security - Models
export * from './lib/models/security';

// Security - Services
export * from './lib/services/security';

// Security - Mock Data
export * from './lib/mock-data/security';

// Module 1 - Models
export * from './lib/models/module-1';

// Module 1 - Services
export * from './lib/services/module-1';

// Module 1 - Mock Data
export * from './lib/mock-data/module-1';

// Référentiels Géographiques - Models
export * from './lib/models/referentiels/geographie.model';

// Référentiels Géographiques - Services
export * from './lib/services/referentiels/region.service';
export * from './lib/services/referentiels/province.service';
export * from './lib/services/referentiels/commune.service';
export * from './lib/services/referentiels/localite.service';

// Référentiels Géographiques - Mock Data
export * from './lib/mock-data/referentiels/regions.mock';
export * from './lib/mock-data/referentiels/provinces.mock';
export * from './lib/mock-data/referentiels/communes.mock';
export * from './lib/mock-data/referentiels/localites.mock';

// Mutuelles (Nouveau système) - Models (Types)
export type {
  Mutuelle as MutuelleV2,
  MutuelleProfessionnelle,
  MutuelleCommunautaire,
  InitiativeMutualiste,
  CreateMutuelleDto as CreateMutuelleV2Dto,
  CreateMutuelleProfessionnelleDto,
  CreateMutuelleCommunautaireDto,
  CreateInitiativeMutualisteDto,
  UpdateMutuelleDto as UpdateMutuelleV2Dto,
  UpdateMutuelleProfessionnelleDto,
  UpdateMutuelleCommunautaireDto,
  UpdateInitiativeMutualisteDto,
  StatistiquesMutuelles,
  TypeMutuelle,
  StatutMutuelle,
} from './lib/models/mutuelles/mutuelle.model';

// Mutuelles (Nouveau système) - Models (Constants)
export {
  SECTEURS_ACTIVITE,
  CORPS_METIERS,
  STATUTS_JURIDIQUES,
} from './lib/models/mutuelles/mutuelle.model';

// Mutuelles (Nouveau système) - Services
export { MutuelleService as MutuelleServiceV2 } from './lib/services/mutuelles/mutuelle.service';

// Mutuelles (Nouveau système) - Mock Data
export {
  MOCK_MUTUELLES as MOCK_MUTUELLES_V2,
  MOCK_MUTUELLES_PROFESSIONNELLES,
  MOCK_MUTUELLES_COMMUNAUTAIRES,
  MOCK_INITIATIVES_MUTUALISTES,
} from './lib/mock-data/mutuelles/mutuelles.mock';

// Module 7 - Communication et Documentation - Models
export * from './lib/models/actualite.model';
export * from './lib/models/documentation.model';

// Module 7 - Communication et Documentation - Services
export * from './lib/services/actualites/actualite.service';
export * from './lib/services/documentation.service';

// API Publique - Mutuelles - Models
export * from './lib/models/mutuelles/public-mutuelle.model';

// API Publique - Mutuelles - Services
export * from './lib/services/mutuelles/public-mutuelle.service';

// Dashboard - Models
export * from './lib/models/dashboard/dashboard.model';

// Dashboard - Services
export * from './lib/services/dashboard/dashboard.service';

// Profile - Models
export * from './lib/models/profile/profile.model';

// Profile - Services
export * from './lib/services/profile/profile.service';

// Demande d'Agrément - Models
export * from './lib/models/demande-agrement/demande-agrement.model';

// Demande d'Agrément - Services (Public)
export * from './lib/services/demande-agrement/demande-agrement-public.service';

// Demande d'Agrément - Services (Admin)
export * from './lib/services/demande-agrement/demande-agrement-admin.service';

// Demande d'Agrément - Services (Mutuelle)
export * from './lib/services/demande-agrement/demande-agrement-mutuelle.service';

// Référentiels géographiques publics
export * from './lib/services/referentiels/referentiel-public.service';
export type { ReferentielResponse } from './lib/services/referentiels/referentiel-public.service';

// Documents publics - Services
export * from './lib/services/documents/document-public.service';

// Systèmes d'adhésion API - Models (nouveaux modèles pour l'API)
export type {
    SystemeAdhesion as SystemeAdhesionAPI,
    CreateSystemeAdhesionRequest,
    UpdateSystemeAdhesionRequest,
    PagedSystemesAdhesionResponse
} from './lib/models/systeme-adhesion.model';

// Systèmes d'adhésion API - Services (nouveau service pour l'API)
export { SystemeAdhesionService as SystemeAdhesionAPIService } from './lib/services/systeme-adhesion.service';

// Localités API - Models (nouveaux modèles pour l'API)
export type {
    Localite as LocaliteAPI,
    CreateLocaliteRequest,
    UpdateLocaliteRequest,
    PagedLocalitesResponse
} from './lib/models/localite.model';

// Localités API - Services (nouveau service pour l'API)
export { LocaliteService as LocaliteAPIService } from './lib/services/localite.service';

// Adhérents API - Models (nouveaux modèles pour l'API)
export type {
    Adherent as AdherentAPI,
    CreateAdherentRequest,
    UpdateAdherentRequest,
    PagedAdherentsResponse
} from './lib/models/adherent.model';

// Adhérents API - Services (nouveau service pour l'API)
export { AdherentService as AdherentAPIService } from './lib/services/adherent.service';

// Personnes à Charge API - Models
export type {
    PersonneACharge,
    CreatePersonneAChargeRequest,
    UpdatePersonneAChargeRequest,
    PagedPersonnesAChargeResponse
} from './lib/models/personne-a-charge.model';

// Personnes à Charge API - Services
export { PersonneAChargeService } from './lib/services/personne-a-charge.service';

// Cotisations API - Models
export type {
    Cotisation,
    CreateCotisationRequest,
    PagedCotisationsResponse
} from './lib/models/cotisation.model';

// Cotisations API - Services
export { CotisationService } from './lib/services/cotisation.service';

// Services Mutuelle API - Models
export type {
    ServiceMutuelle,
    CreateServiceRequest,
    UpdateServiceRequest,
    PagedServicesResponse
} from './lib/models/service-mutuelle.model';

// Services Mutuelle API - Services
export { ServiceMutuelleService } from './lib/services/service-mutuelle.service';

// Types de Service Mutuelle API - Models
export type {
    TypeServiceMutuelle,
    CreateTypeServiceRequest,
    UpdateTypeServiceRequest,
    PagedTypesServiceResponse
} from './lib/models/type-service-mutuelle.model';

// Types de Service Mutuelle API - Services
export { TypeServiceMutuelleService } from './lib/services/type-service-mutuelle.service';

// Packs Mutuelle API - Models
export type {
    PackMutuelle,
    CreatePackRequest,
    UpdatePackRequest,
    PagedPacksResponse
} from './lib/models/pack-mutuelle.model';

// Packs Mutuelle API - Services
export { PackMutuelleService } from './lib/services/pack-mutuelle.service';

// Dashboard Mutuelle API - Models
export type {
    DashboardMutuelle,
    BeneficiairesStats
} from './lib/models/dashboard-mutuelle.model';

// Dashboard Mutuelle API - Services
export { DashboardMutuelleService } from './lib/services/dashboard-mutuelle.service';

// Paramètres Mutuelle API - Models
export type {
    ParametreMutuelle,
    UpdateParametreMutuelleRequest
} from './lib/models/parametre-mutuelle.model';

// Paramètres Mutuelle API - Services
export { ParametreMutuelleService } from './lib/services/parametre-mutuelle.service';

// Parrains API - Models
export type {
    Parrain,
    Filleul,
    CreateParrainRequest,
    UpdateParrainRequest,
    PagedParrainsResponse,
    AddFilleulRequest,
    FilleulType,
    RemoveFilleulsRequest,
    FilleulToRemove
} from './lib/models/parrain.model';

// Parrains API - Services
export { ParrainAPIService } from './lib/services/parrain.service';
