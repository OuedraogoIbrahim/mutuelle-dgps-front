import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Layout } from './layout/layout';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { DemandesAgrementList } from './pages/demandes-agrement/demandes-agrement-list';
import { DemandeAgrementDetail } from './pages/demandes-agrement/demande-agrement-detail';
import { MesDossiersComponent } from './pages/mes-dossiers/mes-dossiers';
import { DossierDetailComponent } from './pages/mes-dossiers/dossier-detail';
import { ValidationDemandesListComponent } from './pages/validation-demandes/validation-demandes-list';
import { ValidationDemandeDetailComponent } from './pages/validation-demandes/validation-demande-detail';
import { RimsListComponent } from './pages/rims/rims-list';
import { RimsDetailComponent } from './pages/rims/rims-detail';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: 'login', component: Login },
    {
        path: '',
        component: Layout,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', component: DashboardComponent },
            { path: 'demandes-agrement', component: DemandesAgrementList },
            { path: 'demandes-agrement/:id', component: DemandeAgrementDetail },
            { path: 'demandes-agrement/federations/:id', component: DemandeAgrementDetail },
            { path: 'demandes-agrement/unions/:id', component: DemandeAgrementDetail },
            { path: 'mes-dossiers', component: MesDossiersComponent },
            { path: 'mes-dossiers/:id', component: DossierDetailComponent },
            { path: 'validation-demandes', component: ValidationDemandesListComponent },
            { path: 'validation-demandes/:id', component: ValidationDemandeDetailComponent },
            { path: 'rims', component: RimsListComponent },
            { path: 'rims/:id', component: RimsDetailComponent },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    { path: '**', redirectTo: '' }
];
