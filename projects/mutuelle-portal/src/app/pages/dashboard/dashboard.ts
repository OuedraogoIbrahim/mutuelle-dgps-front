import { Component, OnInit, inject, AfterViewInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '@mutuelle/core';
import { createIcons, icons } from 'lucide';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardResponse } from '../../models/dashboard.model';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit, AfterViewInit {
    private authService = inject(AuthService);
    private dashboardService = inject(DashboardService);

    loading = signal(true);
    errorMessage = signal<string | null>(null);
    currentUser$ = this.authService.currentUser$;
    
    // Données du dashboard
    dashboardData = signal<DashboardResponse | null>(null);
    
    // Nom de la mutuelle
    nomMutuelle = signal<string>('');
    
    // Statistiques bénéficiaires
    totalAdherents = signal(0);
    adherentsHommes = signal(0);
    adherentsFemmes = signal(0);
    totalPersonnesACharge = signal(0);
    personnesAChargeHommes = signal(0);
    personnesAChargeFemmes = signal(0);
    totalBeneficiaires = signal(0);
    totalHommes = signal(0);
    totalFemmes = signal(0);
    
    // Finances
    montantAdhesionsAnneeEnCours = signal(0);
    montantCotisationsAnneeEnCours = signal(0);
    montantTotalRemboursements = signal(0);
    montantDejaRembourse = signal(0);
    montantRestantAPayer = signal(0);

    ngOnInit() {
        this.loadDashboard();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    private loadDashboard(): void {
        this.loading.set(true);
        this.errorMessage.set(null);

        this.dashboardService.getDashboard().subscribe({
            next: (data) => {
                this.dashboardData.set(data);
                
                // Nom de la mutuelle
                this.nomMutuelle.set(data.nomMutuelle);
                
                // Bénéficiaires
                this.totalAdherents.set(data.beneficiaires.totalAdherents);
                this.adherentsHommes.set(data.beneficiaires.adherentsHommes);
                this.adherentsFemmes.set(data.beneficiaires.adherentsFemmes);
                this.totalPersonnesACharge.set(data.beneficiaires.totalPersonnesACharge);
                this.personnesAChargeHommes.set(data.beneficiaires.personnesAChargeHommes);
                this.personnesAChargeFemmes.set(data.beneficiaires.personnesAChargeFemmes);
                this.totalBeneficiaires.set(data.beneficiaires.totalBeneficiaires);
                this.totalHommes.set(data.beneficiaires.totalHommes);
                this.totalFemmes.set(data.beneficiaires.totalFemmes);
                
                // Finances
                this.montantAdhesionsAnneeEnCours.set(data.finances.montantAdhesionsAnneeEnCours);
                this.montantCotisationsAnneeEnCours.set(data.finances.montantCotisationsAnneeEnCours);
                this.montantTotalRemboursements.set(data.finances.montantTotalRemboursements);
                this.montantDejaRembourse.set(data.finances.montantDejaRembourse);
                this.montantRestantAPayer.set(data.finances.montantRestantAPayer);
                
                this.loading.set(false);
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (error) => {
                this.errorMessage.set('Impossible de charger les données du dashboard');
                this.loading.set(false);
            }
        });
    }
}
