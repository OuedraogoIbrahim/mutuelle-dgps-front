import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { DemandeAgrementService, DashboardCotemsData } from '../../services/demande-agrement.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './dashboard.html',
    styleUrls: ['./dashboard.css'],
})
export class DashboardComponent implements OnInit, AfterViewInit {
    private dashboardService = inject(DemandeAgrementService);

    // Signals
    loading = signal(true);
    error = signal<string | null>(null);
    stats = signal<DashboardCotemsData | null>(null);

    ngOnInit() {
        this.loadDashboardData();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadDashboardData() {
        this.loading.set(true);
        this.error.set(null);

        this.dashboardService.getDashboard().subscribe({
            next: (response) => {
                this.stats.set(response.data);
                this.loading.set(false);
                
                // Initialiser les icÃ´nes aprÃ¨s le rendu des donnÃ©es
                setTimeout(() => createIcons({ icons }), 100);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement des donnÃ©es du dashboard');
                this.loading.set(false);
            }
        });
    }
}

