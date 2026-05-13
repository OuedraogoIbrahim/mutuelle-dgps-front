import { Component, OnInit, inject, signal, computed, AfterViewInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MutuelleStatsService } from '../../services/mutuelle-stats.service';
import { TransformedMutuelleStats } from '../../models/mutuelle-stats.model';
import { Chart } from 'chart.js/auto';

@Component({
    selector: 'app-statistiques',
    templateUrl: './statistiques.html',
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class StatistiquesComponent implements OnInit, AfterViewInit {
    private statsService = inject(MutuelleStatsService);
    private ngZone = inject(NgZone);

    stats = signal<TransformedMutuelleStats | null>(null);
    loading = signal(false);
    error = signal('');
    selectedYear = signal(new Date().getFullYear());
    availableYears = [2024, 2025, 2026, 2027];
    Math = Math;

    // Charts references
    cotisationsChart: Chart | null = null;
    adhesionsChart: Chart | null = null;
    remboursementsChart: Chart | null = null;
    beneficiairesChart: Chart | null = null;

    ngOnInit() {
        this.loadStats();
    }

    ngAfterViewInit() {
        // Ne pas initialiser les graphiques ici, ils seront initialisÃ©s aprÃ¨s le chargement des donnÃ©es
    }

    loadStats() {
        this.loading.set(true);
        this.error.set('');

        try {
            this.statsService.getMutuelleStats(this.selectedYear()).subscribe({
                next: (response) => {
                    this.stats.set(response);
                    this.loading.set(false);
                    // Initialiser les graphiques avec un dÃ©lai
                    setTimeout(() => {
                        this.initCharts();
                    }, 500);
                },
                error: (err) => {
                    this.error.set('Impossible de charger les statistiques. VÃ©rifiez votre connexion.');
                    this.loading.set(false);
                }
            });
        } catch (error) {
            this.error.set('Erreur lors du chargement.');
            this.loading.set(false);
        }
    }

    onYearChange() {
        this.loadStats();
    }

    initCharts() {
        try {
            const data = this.stats();
            if (!data) {
                return;
            }
            
            // ExÃ©cuter en dehors de la zone NgZone pour Ã©viter les dÃ©tections de changement continues
            this.ngZone.runOutsideAngular(() => {
                // Initialiser les graphiques avec un dÃ©lai entre chacun
                setTimeout(() => {
                    this.initCotisationsChart();
                }, 100);

                setTimeout(() => {
                    this.initAdhesionsChart();
                }, 300);

                setTimeout(() => {
                    this.initRemboursementsChart();
                }, 500);

                setTimeout(() => {
                    this.initBeneficiairesChart();
                }, 700);
            });
        } catch (error) {
        }
    }

    initCotisationsChart() {
        try {
            const data = this.stats();
            if (!data) return;

            const canvas = document.getElementById('cotisationsChart') as HTMLCanvasElement;
            if (!canvas) return;

            if (this.cotisationsChart) {
                this.cotisationsChart.destroy();
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            this.cotisationsChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.cotisations.montantsParMois.map(m => m.nomMois),
                    datasets: [{
                        label: 'Cotisations mensuelles',
                        data: data.cotisations.montantsParMois.map(m => m.montant),
                        borderColor: '#8b5cf6',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointBackgroundColor: '#8b5cf6'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return value + ' FCFA';
                                }
                            }
                        }
                    }
                }
            });
        } catch (error) {
        }
    }

    initAdhesionsChart() {
        try {
            const data = this.stats();
            if (!data) return;

            const canvas = document.getElementById('adhesionsChart') as HTMLCanvasElement;
            if (!canvas) return;

            if (this.adhesionsChart) {
                this.adhesionsChart.destroy();
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            this.adhesionsChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.adhesions.montantsParMois.map(m => m.nomMois),
                    datasets: [{
                        label: 'Montant adhÃ©sions',
                        data: data.adhesions.montantsParMois.map(m => m.montant),
                        backgroundColor: '#06b6d4',
                        borderColor: '#0891b2',
                        borderWidth: 1
                    },
                    {
                        label: 'Nombre adhÃ©sions',
                        data: data.adhesions.montantsParMois.map(m => m.nombre),
                        backgroundColor: '#fbbf24',
                        borderColor: '#f59e0b',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        } catch (error) {
        }
    }

    initRemboursementsChart() {
        try {
            const data = this.stats();
            if (!data) return;

            const canvas = document.getElementById('remboursementsChart') as HTMLCanvasElement;
            if (!canvas) return;

            if (this.remboursementsChart) {
                this.remboursementsChart.destroy();
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            this.remboursementsChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.remboursements.montantsParMois.map(m => m.nomMois),
                    datasets: [{
                        label: 'Facture non payÃ©e',
                        data: data.remboursements.montantsParMois.map(m => m.aRembouser),
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 3,
                        pointBackgroundColor: '#ef4444'
                    },
                    {
                        label: 'Facture payÃ©e',
                        data: data.remboursements.montantsParMois.map(m => m.deja_rembourse),
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 3,
                        pointBackgroundColor: '#10b981'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return value + ' FCFA';
                                }
                            }
                        }
                    }
                }
            });
        } catch (error) {
        }
    }

    initBeneficiairesChart() {
        try {
            const data = this.stats();
            if (!data) return;

            const canvas = document.getElementById('beneficiairesChart') as HTMLCanvasElement;
            if (!canvas) return;

            if (this.beneficiairesChart) {
                this.beneficiairesChart.destroy();
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            this.beneficiairesChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.beneficiaires.beneficiairesParMois.map(m => m.nomMois),
                    datasets: [{
                        label: 'BÃ©nÃ©ficiaires',
                        data: data.beneficiaires.beneficiairesParMois.map(m => m.nombre),
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.2)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointBackgroundColor: '#3b82f6'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        } catch (error) {
        }
    }
}

