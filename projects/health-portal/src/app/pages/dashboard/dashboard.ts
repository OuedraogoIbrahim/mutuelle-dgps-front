import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SuiviRemboursementService } from '../../services/suivi-remboursement.service';
import { SuiviRemboursementMutuelle } from '../../models/suivi-remboursement.models';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './dashboard.html'
})
export class DashboardComponent implements OnInit {
    private suiviService = inject(SuiviRemboursementService);
    private router = inject(Router);

    suiviMutuelles = signal<SuiviRemboursementMutuelle[]>([]);
    loading = signal(false);

    // Stats globales calculÃ©es
    get totalMutuelles(): number {
        return this.suiviMutuelles().length;
    }

    get montantTotalDu(): number {
        return this.suiviMutuelles().reduce((sum, s) => sum + s.montantTotalDu, 0);
    }

    get montantTotalPaye(): number {
        return this.suiviMutuelles().reduce((sum, s) => sum + s.montantPaye, 0);
    }

    get montantTotalRestant(): number {
        return this.suiviMutuelles().reduce((sum, s) => sum + s.montantRestant, 0);
    }

    get tauxRemboursementGlobal(): number {
        if (this.montantTotalDu === 0) return 0;
        return (this.montantTotalPaye / this.montantTotalDu) * 100;
    }

    get totalBordereaux(): number {
        return this.suiviMutuelles().reduce((sum, s) => sum + s.nombreBordereaux, 0);
    }

    get totalBordereauxEnAttente(): number {
        return this.suiviMutuelles().reduce((sum, s) => sum + s.nombreBordereauxEnAttente, 0);
    }

    ngOnInit() {
        this.loadSuiviRemboursements();
    }

    loadSuiviRemboursements() {
        this.loading.set(true);
        this.suiviService.getSuiviRemboursements().subscribe({
            next: (data) => {
                this.suiviMutuelles.set(data);
                this.loading.set(false);
            },
            error: (error) => {
                this.loading.set(false);
            }
        });
    }

    getStatusColor(taux: number): string {
        if (taux >= 80) return 'text-green-600';
        if (taux >= 50) return 'text-yellow-600';
        return 'text-red-600';
    }

    getStatusBgColor(taux: number): string {
        if (taux >= 80) return 'bg-green-100';
        if (taux >= 50) return 'bg-yellow-100';
        return 'bg-red-100';
    }

    viewBordereaux(mutuelleId: string) {
        this.router.navigate(['/bordereaux'], { queryParams: { mutuelleId } });
    }
}

