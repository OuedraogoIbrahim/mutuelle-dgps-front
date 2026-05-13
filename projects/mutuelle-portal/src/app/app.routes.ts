import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { Login } from './pages/login/login';
import { Layout } from './layout/layout';
import { Dashboard } from './pages/dashboard/dashboard';
import { MutuelleList } from './pages/mutuelles/mutuelle-list';
import { MutuelleForm } from './pages/mutuelles/mutuelle-form';
import { MutuelleDetail } from './pages/mutuelles/mutuelle-detail';
import { FederationList } from './pages/federations/federation-list';
import { FederationForm } from './pages/federations/federation-form';
import { BordereauxListComponent } from './pages/bordereaux/bordereaux-list';
import { BordereauDetailComponent } from './pages/bordereaux/bordereau-detail';

export const routes: Routes = [
    {
        path: 'login',
        component: Login
    },
    {
        path: '',
        component: Layout,
        canActivate: [authGuard],
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                component: Dashboard,
                data: { title: 'Tableau de Bord' }
            },
            {
                path: 'profile',
                loadComponent: () => import('./pages/profile/profile').then(m => m.ProfileComponent),
                data: { title: 'Mon Profil' }
            },
            {
                path: 'statistiques',
                loadComponent: () => import('./pages/statistiques/statistiques').then(m => m.StatistiquesComponent),
                data: { title: 'Statistiques' }
            },
            {
                path: 'demande-agrement',
                loadComponent: () => import('./pages/demande-agrement/demande-agrement').then(m => m.DemandeAgrementComponent),
                data: { title: 'Demande d\'Agrément' }
            },
            {
                path: 'localites',
                loadComponent: () => import('./pages/localites/localite-list').then(m => m.LocaliteListComponent),
                data: { title: 'Localités' }
            },
            {
                path: 'systemes-adhesion',
                loadComponent: () => import('./pages/systemes-adhesion/systeme-adhesion-list').then(m => m.SystemeAdhesionList),
                data: { title: "Systèmes d'adhésion" }
            },
            {
                path: 'types-soins',
                loadComponent: () => import('./pages/types-soins/types-soins-list').then(m => m.TypesSoinsList),
                data: { title: 'Types de Soins' }
            },
            {
                path: 'prestations',
                loadComponent: () => import('./pages/prestations/prestations-list').then(m => m.PrestationsList),
                data: { title: 'Prestations' }
            },
            {
                path: 'packs-soins',
                loadComponent: () => import('./pages/packs-soins/packs-soins-list').then(m => m.PacksSoinsList),
                data: { title: 'Packs de Soins' }
            },
            {
                path: 'centres-sante',
                data: { title: 'Centres de Santé' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/centres-sante/centres-sante-list').then(m => m.CentresSanteListComponent),
                        data: { title: 'Liste des Centres' }
                    },
                    {
                        path: 'create',
                        loadComponent: () => import('./pages/centres-sante/centre-sante-create').then(m => m.CentreSanteCreateComponent),
                        data: { title: 'Ajouter un Centre' }
                    },
                    {
                        path: 'associer',
                        loadComponent: () => import('./pages/association-centres/association-centres').then(m => m.AssociationCentresComponent),
                        data: { title: 'S\'associer à des centres' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/centres-sante/centre-sante-detail').then(m => m.CentreSanteDetailComponent),
                        data: { title: 'Détails du Centre' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/centres-sante/centre-sante-edit').then(m => m.CentreSanteEditComponent),
                        data: { title: 'Modifier le Centre' }
                    }
                ]
            },
            {
                path: 'conventions',
                data: { title: 'Conventions' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/conventions/conventions-list').then(m => m.ConventionsListComponent),
                        data: { title: 'Liste des Conventions' }
                    },
                    {
                        path: 'create',
                        loadComponent: () => import('./pages/conventions/convention-create').then(m => m.ConventionCreateComponent),
                        data: { title: 'Nouvelle Convention' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/conventions/convention-detail').then(m => m.ConventionDetailComponent),
                        data: { title: 'Détails de la Convention' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/conventions/convention-edit').then(m => m.ConventionEditComponent),
                        data: { title: 'Modifier la Convention' }
                    }
                ]
            },
            {
                path: 'parametres',
                loadComponent: () => import('./pages/parametres/parametres').then(m => m.Parametres),
                data: { title: 'Paramètres' }
            },
            {
                path: 'mutuelles',
                data: { title: 'Mutuelles' },
                children: [
                    {
                        path: '',
                        component: MutuelleList
                    },
                    {
                        path: 'new',
                        component: MutuelleForm,
                        data: { title: 'Nouvelle Mutuelle' }
                    },
                    {
                        path: ':id',
                        component: MutuelleDetail,
                        data: { title: 'Détails' }
                    },
                    {
                        path: ':id/edit',
                        component: MutuelleForm,
                        data: { title: 'Modifier' }
                    }
                ]
            },
            {
                path: 'federations',
                data: { title: 'Fédérations' },
                children: [
                    {
                        path: '',
                        component: FederationList
                    },
                    {
                        path: 'new',
                        component: FederationForm,
                        data: { title: 'Nouvelle Fédération' }
                    },
                    {
                        path: ':id/edit',
                        component: FederationForm,
                        data: { title: 'Modifier' }
                    }
                ]
            },
            {
                path: 'adherents',
                data: { title: 'Adhérents' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/adherents/adherent-list').then(m => m.AdherentList)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/adherents/adherent-form').then(m => m.AdherentForm),
                        data: { title: 'Nouveau' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/adherents/adherent-form').then(m => m.AdherentForm),
                        data: { title: 'Modifier' }
                    }
                ]
            },
            {
                path: 'parrains',
                data: { title: 'Parrains' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/parrains/parrain-list').then(m => m.ParrainList)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/parrains/parrain-form').then(m => m.ParrainForm),
                        data: { title: 'Nouveau' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/parrains/parrain-detail').then(m => m.ParrainDetail),
                        data: { title: 'Détails' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/parrains/parrain-form').then(m => m.ParrainForm),
                        data: { title: 'Modifier' }
                    }
                ]
            },
            {
                path: 'personnes-a-charge',
                data: { title: 'Personnes à charge' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/beneficiaire/beneficiaire-list').then(m => m.BeneficiaireList)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/beneficiaire/beneficiaire-form').then(m => m.BeneficiaireForm),
                        data: { title: 'Nouvelle personne à charge' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/beneficiaire/beneficiaire-form').then(m => m.BeneficiaireForm),
                        data: { title: 'Modifier personne à charge' }
                    }
                ]
            },
            {
                path: 'cotisations',
                data: { title: 'Cotisations' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/cotisations/cotisation-list').then(m => m.CotisationList)
                    },
                    {
                        path: 'parrains',
                        loadComponent: () => import('./pages/cotisations/cotisation-parrain-list').then(m => m.CotisationParrainList),
                        data: { title: 'Cotisations Parrains' }
                    },
                    {
                        path: 'parrains/new',
                        loadComponent: () => import('./pages/cotisations/cotisation-parrain-form').then(m => m.CotisationParrainForm),
                        data: { title: 'Nouvelle Cotisation Parrain' }
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/cotisations/cotisation-form').then(m => m.CotisationForm),
                        data: { title: 'Nouvelle Cotisation' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/cotisations/cotisation-form').then(m => m.CotisationForm),
                        data: { title: 'Modifier Cotisation' }
                    }
                ]
            },
            {
                path: 'comptabilite',
                data: { title: 'Comptabilité' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/comptabilite/comptabilite-list').then(m => m.ComptabiliteList),
                        data: { title: 'Opérations Comptables' }
                    },
                    {
                        path: 'nouveau',
                        loadComponent: () => import('./pages/comptabilite/comptabilite-form').then(m => m.ComptabiliteForm),
                        data: { title: 'Nouvelle Opération' }
                    },
                    {
                        path: 'natures',
                        loadComponent: () => import('./pages/comptabilite/comptabilite-natures').then(m => m.ComptabiliteNatures),
                        data: { title: 'Natures d\'Opération' }
                    }
                ]
            },
            {
                path: 'intermutualite',
                data: { title: 'Intermutualité' },
                children: [
                    {
                        path: '',
                        redirectTo: 'conventions',
                        pathMatch: 'full'
                    },
                    {
                        path: 'conventions',
                        loadComponent: () => import('./pages/intermutualite/conventions-intermutuelle').then(m => m.ConventionsIntermutuelleComponent),
                        data: { title: 'Conventions Inter-Mutuelles' }
                    },
                    {
                        path: 'actes-beneficiaire',
                        loadComponent: () => import('./pages/intermutualite/actes-inter-mutualite-beneficiaire').then(m => m.ActesInterMutualiteBeneficiaireComponent),
                        data: { title: 'Actes Médicaux (Bénéficiaire)' }
                    },
                    {
                        path: 'actes-prestataire',
                        loadComponent: () => import('./pages/intermutualite/actes-inter-mutualite-prestataire').then(m => m.ActesInterMutualitePrestatairéComponent),
                        data: { title: 'Actes Médicaux (Prestataire)' }
                    },
                    {
                        path: 'bordereaux-prestataire',
                        loadComponent: () => import('./pages/intermutualite/bordereau-prestataire').then(m => m.BordereauPrestatairesComponent),
                        data: { title: 'Bordereaux Prestataire' }
                    },
                    {
                        path: 'bordereaux-beneficiaire',
                        loadComponent: () => import('./pages/intermutualite/bordereau-beneficiaire').then(m => m.BordereauBeneficiaireComponent),
                        data: { title: 'Bordereaux Bénéficiaire' }
                    }
                ]
            },
            {
                path: 'bordereaux',
                data: { title: 'Bordereaux' },
                children: [
                    {
                        path: '',
                        component: BordereauxListComponent,
                        data: { title: 'Liste des Bordereaux' }
                    },
                    {
                        path: 'generate',
                        loadComponent: () => import('./pages/bordereaux/bordereau-generate').then(m => m.BordereauGenerateComponent),
                        data: { title: 'Générer un Bordereau' }
                    },
                    {
                        path: ':id',
                        component: BordereauDetailComponent,
                        data: { title: 'Détails du Bordereau' }
                    }
                ]
            },
            {
                path: 'actes-medicaux',
                data: { title: 'Actes Médicaux' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/actes-medicaux/actes-medicaux-list').then(m => m.ActesMedicauxListComponent),
                        data: { title: 'Liste des Actes' }
                    },
                    {
                        path: 'create',
                        loadComponent: () => import('./pages/actes-medicaux/acte-medical-create').then(m => m.ActeMedicalCreateComponent),
                        data: { title: 'Nouvel Acte Médical' }
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/actes-medicaux/acte-medical-detail').then(m => m.ActeMedicalDetailComponent),
                        data: { title: 'Détail Acte Médical' }
                    }
                ]
            },
            {
                path: 'actualites',
                data: { title: 'Actualités' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/actualites/actualite-list').then(m => m.ActualiteListComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./pages/actualites/actualite-form').then(m => m.ActualiteFormComponent),
                        data: { title: 'Nouvelle Actualité' }
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./pages/actualites/actualite-form').then(m => m.ActualiteFormComponent),
                        data: { title: 'Modifier Actualité' }
                    }
                ]
            },
            {
                path: 'conventions',
                data: { title: 'Conventions' },
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./pages/conventions/conventions').then(m => m.Conventions)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./pages/conventions/convention-detail').then(m => m.ConventionDetailComponent),
                        data: { title: 'Détails' }
                    }
                ]
            },
            {
                path: 'settings',
                loadComponent: () => import('./pages/settings/settings').then(m => m.Settings),
                data: { title: 'Paramètres' }
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'login'
    }
];
