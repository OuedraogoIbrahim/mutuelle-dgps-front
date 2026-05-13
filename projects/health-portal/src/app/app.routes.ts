import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Layout } from './layout/layout';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { ParametresComponent } from './pages/parametres/parametres';
import { ActesMedicauxList } from './pages/actes-medicaux/actes-medicaux-list';
import { ActeMedicalCreate } from './pages/actes-medicaux/acte-medical-create';
import { ActeMedicalDetail } from './pages/actes-medicaux/acte-medical-detail';
import { BordereauxList } from './pages/bordereaux/bordereaux-list';
import { BordereauCreate } from './pages/bordereaux/bordereau-create';
import { BordereauDetail } from './pages/bordereaux/bordereau-detail';
import { ConventionsListComponent } from './pages/conventions/conventions-list';
import { ConventionsUnionComponent } from './pages/conventions-union/conventions-union';
import { authGuard } from './guards/auth.guard';
import { agentCentreGuard } from './guards/agent-centre.guard';

export const routes: Routes = [
    { path: 'login', component: Login },
    {
        path: '',
        component: Layout,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', component: DashboardComponent },
            { path: 'actes-medicaux', component: ActesMedicauxList },
            { path: 'actes-medicaux/nouveau', component: ActeMedicalCreate },
            { path: 'actes-medicaux/:id', component: ActeMedicalDetail },
            { path: 'bordereaux', component: BordereauxList },
            { path: 'bordereaux/nouveau', component: BordereauCreate },
            { path: 'bordereaux/:id', component: BordereauDetail },
            { path: 'conventions', component: ConventionsListComponent },
            {
                path: 'conventions-union',
                component: ConventionsUnionComponent,
                canActivate: [agentCentreGuard],
                data: { title: 'Conventions des Unions' }
            },
            { path: 'parametres', component: ParametresComponent },
            {
                path: 'profile',
                loadComponent: () => import('./pages/profile/profile').then(m => m.ProfileComponent),
                data: { title: 'Mon Profil' }
            },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    { path: '**', redirectTo: '' }
];
