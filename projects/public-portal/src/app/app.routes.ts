import { Routes } from '@angular/router';
import { PublicLayout } from './layouts/public-layout/public-layout';
import { Home } from './pages/home/home';
import { Accreditation } from './pages/accreditation/accreditation';
import { Membership } from './pages/membership/membership';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { MutuelleDetailComponent } from './pages/mutuelle-detail/mutuelle-detail';
import { authGuard } from './guards/auth.guard';
import { unionGuard } from './guards/union.guard';
import { organisationGuard } from './guards/organisation.guard';

export const routes: Routes = [
    { path: 'login', component: Login },
    { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
    { path: 'dashboard/mutuelle/:id', component: MutuelleDetailComponent, canActivate: [authGuard] },
    {
        path: '',
        component: PublicLayout,
        children: [
            { path: '', component: Home },
            { path: 'accreditation', component: Accreditation },
            { path: 'membership', component: Membership },
            { path: 'mutuelles', loadComponent: () => import('./pages/mutuelles/mutuelles').then(m => m.Mutuelles) },
            { path: 'mutuelles/:id', loadComponent: () => import('./pages/mutuelles/mutuelle-details').then(m => m.MutuelleDetails) },
            { path: 'statistiques', loadComponent: () => import('./pages/statistiques/statistiques').then(m => m.StatistiquesComponent) },
            { path: 'centres-sante', loadComponent: () => import('./pages/centres-sante/centres-sante').then(m => m.CentresSanteComponent) },
            { path: 'prestations', loadComponent: () => import('./pages/prestations/prestations').then(m => m.PrestationsComponent) },
            { path: 'conventions', loadComponent: () => import('./pages/conventions/conventions').then(m => m.ConventionsComponent), canActivate: [unionGuard] },
            { path: 'organisations/actualites', loadComponent: () => import('./pages/organisations-actualites/organisations-actualites').then(m => m.OrganisationsActualitesComponent), canActivate: [organisationGuard] },
            { path: 'actualites', loadComponent: () => import('./pages/actualites/actualites').then(m => m.Actualites) },
            { path: 'actualites/:id', loadComponent: () => import('./pages/actualites/actualite-detail').then(m => m.ActualiteDetailComponent) },
            { path: 'reglementations', loadComponent: () => import('./pages/reglementations/reglementations').then(m => m.Reglementations) }
        ]
    }
];
