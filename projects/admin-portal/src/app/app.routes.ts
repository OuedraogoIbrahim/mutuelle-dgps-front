import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./pages/login/login').then(m => m.Login)
    },
    {
        path: '',
        component: LayoutComponent,
        canActivate: [authGuard],
        children: [
            {
                path: '',
                loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard)
            },
            {
                path: 'users',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/users/user-list').then(m => m.UserListComponent),
                        data: { title: 'Utilisateurs' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/users/user-form').then(m => m.UserFormComponent),
                        data: { title: 'Nouvel utilisateur' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/users/user-details').then(m => m.UserDetailsComponent),
                        data: { title: 'Détails utilisateur' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/users/user-form').then(m => m.UserFormComponent),
                        data: { title: 'Modifier utilisateur' }
                    }
                ]
            },
            {
                path: 'roles',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/roles/role-list').then(m => m.RoleListComponent),
                        data: { title: 'Rôles & Permissions' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/roles/role-form').then(m => m.RoleFormComponent),
                        data: { title: 'Nouveau rôle' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/roles/role-form').then(m => m.RoleFormComponent),
                        data: { title: 'Modifier rôle' }
                    }
                ]
            },
            {
                path: 'federations',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/federations/federation-list').then(m => m.FederationListComponent),
                        data: { title: 'Fédérations' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/federations/federation-form').then(m => m.FederationFormComponent),
                        data: { title: 'Nouvelle fédération' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/federations/federation-details').then(m => m.FederationDetailsComponent),
                        data: { title: 'Détails fédération' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/federations/federation-form').then(m => m.FederationFormComponent),
                        data: { title: 'Modifier fédération' }
                    }
                ]
            },
            {
                path: 'unions',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/unions/union-list').then(m => m.UnionListComponent),
                        data: { title: 'Unions' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/unions/union-form').then(m => m.UnionFormComponent),
                        data: { title: 'Nouvelle union' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/unions/union-details').then(m => m.UnionDetailsComponent),
                        data: { title: 'Détails union' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/unions/union-form').then(m => m.UnionFormComponent),
                        data: { title: 'Modifier union' }
                    }
                ]
            },
            {
                path: 'profile',
                loadComponent: () => import('./pages/profile/profile').then(m => m.ProfileComponent),
                data: { title: 'Mon Profil' }
            },
            {
                path: 'configuration',
                loadComponent: () => import('./pages/configuration/configuration').then(m => m.ConfigurationComponent),
                data: { title: 'Configuration' }
            },
            {
                path: 'demandes-agrement',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/demandes-agrement/demandes-agrement-list').then(m => m.DemandesAgrementListComponent),
                        data: { title: 'Demandes d\'Agrément' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/demandes-agrement/demande-agrement-details').then(m => m.DemandeAgrementDetailsComponent),
                        data: { title: 'Détails demande d\'agrément' }
                    }
                ]
            },
            {
                path: 'groups',
                loadComponent: () => import('./pages/generic/generic').then(m => m.GenericComponent),
                data: { title: 'Groupes' }
            },
            {
                path: 'regions',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/regions/region-list').then(m => m.RegionListComponent),
                        data: { title: 'Régions' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/regions/region-form').then(m => m.RegionFormComponent),
                        data: { title: 'Nouvelle région' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/regions/region-details').then(m => m.RegionDetailsComponent),
                        data: { title: 'Détails région' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/regions/region-form').then(m => m.RegionFormComponent),
                        data: { title: 'Modifier région' }
                    }
                ]
            },
            {
                path: 'provinces',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/provinces/province-list').then(m => m.ProvinceListComponent),
                        data: { title: 'Provinces' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/provinces/province-form').then(m => m.ProvinceFormComponent),
                        data: { title: 'Nouvelle province' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/provinces/province-details').then(m => m.ProvinceDetailsComponent),
                        data: { title: 'Détails province' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/provinces/province-form').then(m => m.ProvinceFormComponent),
                        data: { title: 'Modifier province' }
                    }
                ]
            },
            {
                path: 'communes',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/communes/commune-list').then(m => m.CommuneListComponent),
                        data: { title: 'Communes' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/communes/commune-form').then(m => m.CommuneFormComponent),
                        data: { title: 'Nouvelle commune' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/communes/commune-details').then(m => m.CommuneDetailsComponent),
                        data: { title: 'Détails commune' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/communes/commune-form').then(m => m.CommuneFormComponent),
                        data: { title: 'Modifier commune' }
                    }
                ]
            },
            {
                path: 'localites',
                loadComponent: () => import('./pages/referentiels/localites/localites').then(m => m.LocalitesComponent),
                data: { title: 'Localités' }
            },
            {
                path: 'centres-sante',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/centres-sante/centre-sante-list').then(m => m.CentreSanteListComponent),
                        data: { title: 'Centres de Santé' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/centres-sante/centre-sante-form').then(m => m.CentreSanteFormComponent),
                        data: { title: 'Nouveau Centre de Santé' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/centres-sante/centre-sante-details').then(m => m.CentreSanteDetailsComponent),
                        data: { title: 'Détails Centre de Santé' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/centres-sante/centre-sante-form').then(m => m.CentreSanteFormComponent),
                        data: { title: 'Modifier Centre de Santé' }
                    }
                ]
            },
            {
                path: 'health-centers',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/health-centers/health-centers').then(m => m.HealthCentersComponent),
                        data: { title: 'Centres de Santé' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/health-centers/health-center-form').then(m => m.HealthCenterFormComponent),
                        data: { title: 'Nouveau Centre de Santé' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/health-centers/health-center-form').then(m => m.HealthCenterFormComponent),
                        data: { title: 'Modifier Centre de Santé' }
                    }
                ]
            },
            {
                path: 'health-center-types',
                loadComponent: () => import('./pages/health-center-types/health-center-types').then(m => m.HealthCenterTypesComponent),
                data: { title: 'Types de Centres' }
            },
            {
                path: 'federations',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/federations/federations').then(m => m.FederationsComponent),
                        data: { title: 'Fédérations' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/federations/federation-form').then(m => m.FederationFormComponent),
                        data: { title: 'Nouvelle Fédération' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/federations/federation-form').then(m => m.FederationFormComponent),
                        data: { title: 'Modifier Fédération' }
                    }
                ]
            },
            {
                path: 'unions',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/unions/unions').then(m => m.UnionsComponent),
                        data: { title: 'Unions' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/unions/union-form').then(m => m.UnionFormComponent),
                        data: { title: 'Nouvelle Union' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/unions/union-form').then(m => m.UnionFormComponent),
                        data: { title: 'Modifier Union' }
                    }
                ]
            },
            {
                path: 'mutuelles',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/mutuelles/mutuelles').then(m => m.MutuellesComponent),
                        data: { title: 'Mutuelles' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/mutuelles/mutuelle-form').then(m => m.MutuelleFormComponent),
                        data: { title: 'Nouvelle Mutuelle' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/mutuelles/mutuelle-details').then(m => m.MutuelleDetailsComponent),
                        data: { title: 'Détails Mutuelle' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/mutuelles/mutuelle-form').then(m => m.MutuelleFormComponent),
                        data: { title: 'Modifier Mutuelle' }
                    }
                ]
            },
            {
                path: 'initiatives-mutuelles',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/initiatives-mutuelles/initiatives-mutuelles').then(m => m.InitiativesMutuelles),
                        data: { title: 'Initiatives Mutualistes' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/initiatives-mutuelles/initiative-mutuelle-form').then(m => m.InitiativeMutuelleFormComponent),
                        data: { title: 'Nouvelle Initiative Mutualiste' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/initiatives-mutuelles/initiative-mutuelle-details').then(m => m.InitiativeMutuelleDetailsComponent),
                        data: { title: 'Détails Initiative' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/initiatives-mutuelles/initiative-mutuelle-form').then(m => m.InitiativeMutuelleFormComponent),
                        data: { title: 'Modifier Initiative' }
                    }
                ]
            },
            {
                path: 'beneficiaires',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/beneficiaires/beneficiaires-list').then(m => m.BeneficiairesListComponent),
                        data: { title: 'Bénéficiaires' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/beneficiaires/beneficiaire-show').then(m => m.BeneficiaireShowComponent),
                        data: { title: 'Détails Bénéficiaire' }
                    }
                ]
            },
            {
                path: 'statistiques-mutuelle',
                loadComponent: () => import('./pages/statistiques-mutuelle/statistiques-mutuelle').then(m => m.StatistiquesMutuelleComponent),
                data: { title: 'Statistiques Mutuelle' }
            },
            {
                path: 'rims',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/rims/rims-list').then(m => m.RimsListComponent),
                        data: { title: 'RIMS' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/rims/rims-detail').then(m => m.RimsDetailComponent),
                        data: { title: 'Détails Mutuelle - RIMS' }
                    }
                ]
            },
            {
                path: 'mes-dossiers',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/mes-dossiers/mes-dossiers').then(m => m.MesDossiersComponent),
                        data: { title: 'Mes Dossiers' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/mes-dossiers/dossier-detail').then(m => m.DossierDetailComponent),
                        data: { title: 'Détails du dossier' }
                    }
                ]
            },
            {
                path: 'conventions',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/conventions/convention-list').then(m => m.ConventionList),
                        data: { title: 'Conventions' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/conventions/convention-detail').then(m => m.ConventionDetail),
                        data: { title: 'Détails de la convention' }
                    }
                ]
            },
            {
                path: 'structures-accompagnement',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/structures-accompagnement/structures-accompagnement').then(m => m.StructuresAccompagnementComponent),
                        data: { title: 'Structures d\'Accompagnement' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/structures-accompagnement/structure-accompagnement-form').then(m => m.StructureAccompagnementFormComponent),
                        data: { title: 'Nouvelle Structure' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/structures-accompagnement/structure-accompagnement-details').then(m => m.StructureAccompagnementDetailsComponent),
                        data: { title: 'Détails Structure' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/structures-accompagnement/structure-accompagnement-form').then(m => m.StructureAccompagnementFormComponent),
                        data: { title: 'Modifier Structure' }
                    }
                ]
            },
            {
                path: 'types-soins',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/types-soins/types-soins').then(m => m.TypesSoinsComponent),
                        data: { title: 'Types de Soins' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/types-soins/type-soin-form').then(m => m.TypeSoinFormComponent),
                        data: { title: 'Nouveau Type de Soin' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/types-soins/type-soin-form').then(m => m.TypeSoinFormComponent),
                        data: { title: 'Modifier Type de Soin' }
                    }
                ]
            },
            {
                path: 'prestations',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/prestations/prestations').then(m => m.PrestationsComponent),
                        data: { title: 'Prestations' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/prestations/prestation-form').then(m => m.PrestationFormComponent),
                        data: { title: 'Nouvelle Prestation' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/prestations/prestation-form').then(m => m.PrestationFormComponent),
                        data: { title: 'Modifier Prestation' }
                    }
                ]
            },
            {
                path: 'services-standards',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/services-standards/services-standards-list').then(m => m.ServicesStandardsListComponent),
                        data: { title: 'Services Standards' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/services-standards/service-standard-form').then(m => m.ServiceStandardFormComponent),
                        data: { title: 'Nouveau Service Standard' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/services-standards/service-standard-form').then(m => m.ServiceStandardFormComponent),
                        data: { title: 'Modifier Service Standard' }
                    }
                ]
            },
            {
                path: 'services',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/services/services').then(m => m.ServicesComponent),
                        data: { title: 'Services' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/services/service-form').then(m => m.ServiceFormComponent),
                        data: { title: 'Nouveau Service' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/services/service-form').then(m => m.ServiceFormComponent),
                        data: { title: 'Modifier Service' }
                    }
                ]
            },
            {
                path: 'types-centres-sante',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/types-centres-sante/types-centres-sante').then(m => m.TypesCentresSanteComponent),
                        data: { title: 'Types de Centres' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/types-centres-sante/type-centre-sante-form').then(m => m.TypeCentreSanteFormComponent),
                        data: { title: 'Nouveau Type de Centre' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/types-centres-sante/type-centre-sante-form').then(m => m.TypeCentreSanteFormComponent),
                        data: { title: 'Modifier Type de Centre' }
                    }
                ]
            },
            {
                path: 'centres-sante',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/health-centers/health-centers').then(m => m.HealthCentersComponent),
                        data: { title: 'Centres de Santé' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/health-centers/health-center-form').then(m => m.HealthCenterFormComponent),
                        data: { title: 'Nouveau Centre de Santé' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/health-centers/health-center-form').then(m => m.HealthCenterFormComponent),
                        data: { title: 'Modifier Centre de Santé' }
                    }
                ]
            },
            {
                path: 'conventions',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/conventions/conventions').then(m => m.ConventionsComponent),
                        data: { title: 'Conventions' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/conventions/convention-form').then(m => m.ConventionFormComponent),
                        data: { title: 'Nouvelle Convention' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/conventions/convention-form').then(m => m.ConventionFormComponent),
                        data: { title: 'Modifier Convention' }
                    }
                ]
            },
            {
                path: 'actualites',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/actualites/actualites-list.component').then(m => m.ActualitesListComponent),
                        data: { title: 'Actualités' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/actualites/actualite-form').then(m => m.ActualiteFormComponent),
                        data: { title: 'Nouvelle actualité' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/actualites/actualite-form').then(m => m.ActualiteFormComponent),
                        data: { title: 'Modifier actualité' }
                    }
                ]
            },
            {
                path: 'documentation',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/documentation/documents').then(m => m.DocumentsComponent),
                        data: { title: 'Documents' }
                    },
                    {
                        path: 'upload',
                        loadComponent: () => import('./pages/documentation/document-upload').then(m => m.DocumentUploadComponent),
                        data: { title: 'Importer un document' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/documentation/document-show').then(m => m.DocumentShowComponent),
                        data: { title: 'Détails du document' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/documentation/document-edit').then(m => m.DocumentEditComponent),
                        data: { title: 'Modifier le document' }
                    }
                ]
            },
            {
                path: 'apis',
                loadComponent: () => import('./pages/generic/generic').then(m => m.GenericComponent),
                data: { title: 'APIs' }
            }
        ]
    }
];
