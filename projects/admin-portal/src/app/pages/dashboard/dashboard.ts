import { Component, OnInit, AfterViewInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { Chart, registerables } from 'chart.js';
import { DashboardAdminService } from '../../services/dashboard-admin.service';
import { MutuelleService } from '../../services/mutuelle.service';
import { CentreSanteService } from '../../services/centre-sante.service';
import { Mutuelle } from '../../models/mutuelle.models';
import { CentreSante } from '../../models/centre-sante.models';
import type { 
  DashboardAdminResponse, 
  StatistiquesGlobales 
} from '../../models/dashboard-admin.model';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, AfterViewInit {
  private dashboardService = inject(DashboardAdminService);
  private mutuelleService = inject(MutuelleService);
  private centreSanteService = inject(CentreSanteService);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  // Signals
  loading = signal(true);
  error = signal<string | null>(null);
  dashboardData = signal<DashboardAdminResponse | null>(null);
  selectedYear = signal<number>(new Date().getFullYear());
  availableYears = [2024, 2025, 2026, 2027];

  // Prestations Filters
  mutuelles = signal<Mutuelle[]>([]);
  centresSante = signal<CentreSante[]>([]);
  selectedMutuelleId = signal<string>('');
  selectedCentreSanteId = signal<string>('');
  searchMutuelles = signal<string>('');
  searchCentres = signal<string>('');

  // Computed filtered lists
  filteredMutuelles = computed(() => {
    const search = this.searchMutuelles().toLowerCase();
    return this.mutuelles().filter(m => {
      const nom = (m.nom || '').toLowerCase();
      const code = (m.code || '').toLowerCase();
      return nom.includes(search) || code.includes(search);
    });
  });

  filteredCentres = computed(() => {
    const search = this.searchCentres().toLowerCase();
    return this.centresSante().filter(c => {
      const nom = (c.nom || '').toLowerCase();
      const code = (c.code || '').toLowerCase();
      return nom.includes(search) || code.includes(search);
    });
  });

  // Charts
  charts: { [key: string]: Chart } = {};

  ngOnInit() {
    // Charger les filtres depuis l'URL
    this.activatedRoute.queryParams.subscribe(params => {
      if (params['mutuelleId']) {
        this.selectedMutuelleId.set(params['mutuelleId']);
      }
      if (params['centreSanteId']) {
        this.selectedCentreSanteId.set(params['centreSanteId']);
      }
    });
    
    // Charger les listes
    this.loadMutuelles();
    this.loadCentresSante();
    
    // Charger les donnÃ©es du dashboard
    this.loadDashboardData();
  }

  ngAfterViewInit() {
    createIcons({ icons });
  }

  loadMutuelles() {
    this.mutuelleService.getAllMutuelles().subscribe({
      next: (mutuelles: Mutuelle[]) => {
        this.mutuelles.set(mutuelles);
      },
      error: (err: any) => {
      }
    });
  }

  loadCentresSante() {
    // Charger tous les centres (pagination avec page 0, size trÃ¨s grand)
    this.centreSanteService.getCentresSante(0, 1000).subscribe({
      next: (response: any) => {
        const centres: CentreSante[] = response.content || [];
        this.centresSante.set(centres);
      },
      error: (err: any) => {
      }
    });
  }

  getSelectedMutuelleName(): string {
    const id = this.selectedMutuelleId();
    if (!id) return '';
    const mutuelle = this.mutuelles().find(m => m.id === id);
    return mutuelle?.nom || '';
  }

  getSelectedCentreName(): string {
    const id = this.selectedCentreSanteId();
    if (!id) return '';
    const centre = this.centresSante().find(c => c.id === id);
    return centre?.nom || '';
  }

  selectMutuelle(mutuelle: Mutuelle) {
    this.selectedMutuelleId.set(mutuelle.id);
    this.searchMutuelles.set('');
  }

  selectCentre(centre: CentreSante) {
    this.selectedCentreSanteId.set(centre.id);
    this.searchCentres.set('');
  }

  clearMutuelle() {
    this.selectedMutuelleId.set('');
    this.searchMutuelles.set('');
  }

  clearCentre() {
    this.selectedCentreSanteId.set('');
    this.searchCentres.set('');
  }

  filtrerPrestations() {
    const queryParams: any = {};
    
    if (this.selectedMutuelleId()) {
      queryParams['mutuelleId'] = this.selectedMutuelleId();
    }
    if (this.selectedCentreSanteId()) {
      queryParams['centreSanteId'] = this.selectedCentreSanteId();
    }
    
    // Mettre Ã  jour l'URL
    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams,
      queryParamsHandling: 'merge'
    });
    
    // Recharger les donnÃ©es
    this.loadDashboardData();
  }

  onYearChange(year: number) {
    this.selectedYear.set(year);
    this.loadDashboardData();
  }

  getUtilisateurRoles() {
    const data = this.dashboardData();
    if (!data?.statistiquesGlobales?.utilisateurs?.parRole) return [];
    
    const parRole = data.statistiquesGlobales.utilisateurs.parRole;
    return Object.entries(parRole)
      .filter(([, value]) => value && value > 0)
      .map(([key, value]) => ({ key, value: value as number }))
      .sort((a, b) => (b.value || 0) - (a.value || 0));
  }

  getRoleLabel(role: string): string {
    const roleLabels: { [key: string]: string } = {
      'ADMIN_DGPS': 'Admin DGPS',
      'AGENT_CENTRE': 'Agent Centre',
      'GESTIONNAIRE_MUTUELLE': 'Gest. Mutuelle',
      'SECRETARIAT_COTEMS': 'SecrÃ©tariat COTEMS',
      'UTILISATEUR_COTEMS': 'Utilisateur COTEMS',
      'VALIDATEUR_AGREMENT': 'Validateur AgrÃ©ment',
      'ADMINISTRATEUR': 'Administrateur',
    };
    return roleLabels[role] || role;
  }

  getMutuellesParCategories() {
    const data = this.dashboardData();
    if (!data?.mutuellesParCategorie) return [];
    
    const categories = data.mutuellesParCategorie;
    return [
      { label: 'Communautaire', value: categories.communautaire, color: '#009739' },
      { label: 'Professionnelle', value: categories.professionnelle, color: '#0c4a6e' },
      // { label: 'Initiative Mutualiste', value: categories.initiativeMutualiste, color: '#FCD116' },
    ].filter(cat => cat.value > 0)
     .sort((a, b) => b.value - a.value);
  }

  getTotalMutuellesParCategories() {
    return this.getMutuellesParCategories().reduce((sum, cat) => sum + cat.value, 0);
  }

  loadDashboardData() {
    this.loading.set(true);
    this.error.set(null);

    this.dashboardService.getDashboardData(
      this.selectedYear(),
      this.selectedMutuelleId() || undefined,
      this.selectedCentreSanteId() || undefined
    ).subscribe({
      next: (data) => {
        this.dashboardData.set(data);
        this.loading.set(false);
        
        // Init charts after data is loaded
        setTimeout(() => this.initCharts(), 100);
      },
      error: (err) => {
        this.error.set('Erreur lors du chargement des donnÃ©es du dashboard');
        this.loading.set(false);
      }
    });
  }

  initCharts() {
    const data = this.dashboardData();
    if (!data) return;

    // Destroy existing charts
    Object.values(this.charts).forEach(chart => chart?.destroy());
    this.charts = {};

    this.initAdherentsChart(data);
    this.initCotisationsChart(data);
    this.initMutuellesParTypeChart(data);
    this.initMutuellesParRegionChart(data);
    this.initTopMutuellesBeneficiairesChart(data);
    this.initTopMutellesCotisationsChart(data);
    this.initFacturesChart(data);
  }

  initAdherentsChart(data: DashboardAdminResponse) {
    const ctx = document.getElementById('adherentsChart') as HTMLCanvasElement;
    if (!ctx) return;

    // âœ… DonnÃ©es des adhÃ©rents
    const adherentsDonnees = data.adherentsSixDerniersMois.donnees;
    const adherentsLabels = adherentsDonnees.map(d => d.moisNom);
    const adherentsValues = adherentsDonnees.map(d => d.nombreAdherents);

    // âœ… DonnÃ©es des bÃ©nÃ©ficiaires
    const beneficiairesDonnees = data.beneficiairesSixDerniersMois.donnees;
    const beneficiairesValues = beneficiairesDonnees.map((d: any) => d.nombre);

    this.charts['adherents'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: adherentsLabels,
        datasets: [
          {
            label: 'Nombre d\'adhÃ©rents',
            data: adherentsValues,
            borderColor: '#009739',
            backgroundColor: 'rgba(0, 151, 57, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#009739',
            pointBorderColor: '#fff',
            pointBorderWidth: 2
          },
          {
            label: 'Nombre de bÃ©nÃ©ficiaires',
            data: beneficiairesValues,
            borderColor: '#0c4a6e',
            backgroundColor: 'rgba(12, 74, 110, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#0c4a6e',
            pointBorderColor: '#fff',
            pointBorderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { 
            display: true,
            position: 'top',
            labels: {
              font: { size: 12 },
              padding: 15,
              usePointStyle: true
            }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 }
          }
        },
        scales: {
          x: { 
            grid: { display: false },
            ticks: { font: { size: 12 } }
          },
          y: { 
            grid: { color: 'rgba(0, 0, 0, 0.05)' },
            ticks: { font: { size: 12 } },
            beginAtZero: true
          }
        }
      }
    });
  }

  initCotisationsChart(data: DashboardAdminResponse) {
    const ctx = document.getElementById('cotisationsChart') as HTMLCanvasElement;
    if (!ctx) return;

    const cotisations = data.cotisationsParMois;
    const labels = cotisations.map(c => c.moisNom);
    const values = cotisations.map(c => c.montantTotal);

    this.charts['cotisations'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Montant total (FCFA)',
          data: values,
          backgroundColor: '#0c4a6e',
          borderRadius: 8,
          barThickness: 40
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 },
            callbacks: {
              label: (context) => {
                const value = context.parsed.y;
                return `Montant: ${(value || 0).toLocaleString('fr-FR')} FCFA`;
              }
            }
          }
        },
        scales: {
          x: { 
            grid: { display: false },
            ticks: { font: { size: 11 } }
          },
          y: { 
            grid: { color: 'rgba(0, 0, 0, 0.05)' },
            ticks: { 
              font: { size: 11 },
              callback: (value) => {
                return (value as number).toLocaleString('fr-FR');
              }
            },
            beginAtZero: true
          }
        }
      }
    });
  }

  initMutuellesParTypeChart(data: DashboardAdminResponse) {
    const ctx = document.getElementById('categoriesChart') as HTMLCanvasElement;
    if (!ctx) return;

    const categories = data.mutuellesParCategorie;
    
    this.charts['categories'] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Communautaire', 'Professionnelle', 'Initiative Mutualiste'],
        datasets: [{
          data: [
            categories.communautaire,
            categories.professionnelle,
            categories.initiativeMutualiste,
          ],
          backgroundColor: ['#009739', '#0c4a6e', '#FCD116'],
          borderWidth: 0,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              font: { size: 12 },
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 },
            callbacks: {
              label: (context) => {
                const label = context.label || '';
                const value = context.parsed || 0;
                const total = categories.communautaire + categories.professionnelle + 
                             categories.initiativeMutualiste;
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        }
      }
    });
  }

  initMutuellesParRegionChart(data: DashboardAdminResponse) {
    const ctx = document.getElementById('regionsChart') as HTMLCanvasElement;
    if (!ctx) return;

    const regions = data.regionsAvecPlusDeMutuelles;
    const labels = regions.map(r => r.regionNom);
    const values = regions.map(r => r.nombreMutuelles);

    // Palette de couleurs pour chaque rÃ©gion
    const colors = [
      '#009739', // Vert
      '#0c4a6e', // Bleu foncÃ©
      '#dc2626', // Rouge
      '#ea580c', // Orange
      '#f59e0b', // Ambre
      '#8b5cf6', // Violet
      '#06b6d4', // Cyan
      '#ec4899', // Rose
      '#14b8a6', // Teal
      '#f97316', // Orange brÃ»lÃ©
      '#6366f1', // Indigo
      '#10b981', // Vert Ã©meraude
    ];

    const backgroundColor = values.map((_, index) => colors[index % colors.length]);

    this.charts['regions'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Nombre de mutuelles',
          data: values,
          backgroundColor: backgroundColor,
          borderRadius: 8,
          barThickness: 35
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 }
          }
        },
        scales: {
          x: { 
            grid: { display: false },
            beginAtZero: true,
            ticks: { font: { size: 11 } }
          },
          y: { 
            grid: { display: false },
            ticks: { font: { size: 11 } }
          }
        }
      }
    });
  }

  initTopMutuellesBeneficiairesChart(data: DashboardAdminResponse) {
    const ctx = document.getElementById('topMutuellesBeneficiairesChart') as HTMLCanvasElement;
    if (!ctx || !data.topMutuellesBeneficiaires || data.topMutuellesBeneficiaires.length === 0) return;

    const topMutuelles = data.topMutuellesBeneficiaires.slice(0, 8);
    const labels = topMutuelles.map(m => m.mutuelleNom);
    const values = topMutuelles.map(m => m.nombreBeneficiaires);

    this.charts['topBeneficiaires'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Nombre de bÃ©nÃ©ficiaires',
          data: values,
          backgroundColor: '#7c3aed',
          borderRadius: 8,
          barThickness: 40
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 }
          }
        },
        scales: {
          x: { 
            grid: { display: false },
            ticks: { font: { size: 10 } }
          },
          y: { 
            grid: { color: 'rgba(0, 0, 0, 0.05)' },
            ticks: { 
              font: { size: 11 },
              callback: (value) => {
                return (value as number).toLocaleString('fr-FR');
              }
            },
            beginAtZero: true
          }
        }
      }
    });
  }

  initTopMutellesCotisationsChart(data: DashboardAdminResponse) {
    const ctx = document.getElementById('topMutellesCotisationsChart') as HTMLCanvasElement;
    if (!ctx || !data.topMutellesCotisations || data.topMutellesCotisations.length === 0) return;

    const topMutuelles = data.topMutellesCotisations.slice(0, 8);
    const labels = topMutuelles.map(m => m.mutuelleNom);
    const values = topMutuelles.map(m => m.montantCotisationPaye);

    this.charts['topCotisations'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Montant cotisations payÃ©es (FCFA)',
          data: values,
          backgroundColor: '#f59e0b',
          borderRadius: 8,
          barThickness: 40
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 },
            callbacks: {
              label: (context) => {
                const value = context.parsed.y;
                return `Montant: ${(value || 0).toLocaleString('fr-FR')} FCFA`;
              }
            }
          }
        },
        scales: {
          x: { 
            grid: { display: false },
            ticks: { font: { size: 10 } }
          },
          y: { 
            grid: { color: 'rgba(0, 0, 0, 0.05)' },
            ticks: { 
              font: { size: 11 },
              callback: (value) => {
                return (value as number).toLocaleString('fr-FR');
              }
            },
            beginAtZero: true
          }
        }
      }
    });
  }

  initFacturesChart(data: DashboardAdminResponse) {
    const ctx = document.getElementById('facturesChart') as HTMLCanvasElement;
    if (!ctx) return;

    // Si pas de donnÃ©es, gÃ©nÃ©rer 3 mois par dÃ©faut avec des valeurs Ã  0
    let donnees = data.prestationsStats?.donnees || [];
    if (donnees.length === 0) {
      const moisActuel = new Date().getMonth();
      const moisNoms = ['Jan', 'FÃ©v', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'AoÃ»', 'Sep', 'Oct', 'Nov', 'DÃ©c'];
      donnees = [
        {
          moisCode: String(moisActuel - 2).padStart(2, '0'),
          moisNom: moisNoms[(moisActuel - 2 + 12) % 12],
          montantTotal: 0,
          partBeneficiaire: 0,
          partMutuelle: 0
        },
        {
          moisCode: String(moisActuel - 1).padStart(2, '0'),
          moisNom: moisNoms[(moisActuel - 1 + 12) % 12],
          montantTotal: 0,
          partBeneficiaire: 0,
          partMutuelle: 0
        },
        {
          moisCode: String(moisActuel).padStart(2, '0'),
          moisNom: moisNoms[moisActuel],
          montantTotal: 0,
          partBeneficiaire: 0,
          partMutuelle: 0
        }
      ];
    }

    const labels = donnees.map(d => d.moisNom);
    const montantsTotal = donnees.map(d => d.montantTotal);
    const partsBeneficiaire = donnees.map(d => d.partBeneficiaire);
    const partsMutuelle = donnees.map(d => d.partMutuelle);

    this.charts['factures'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Montant Total',
            data: montantsTotal,
            borderColor: '#0c4a6e',
            backgroundColor: 'rgba(12, 74, 110, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#0c4a6e',
            pointBorderColor: '#fff',
            pointBorderWidth: 2
          },
          {
            label: 'Part BÃ©nÃ©ficiaire',
            data: partsBeneficiaire,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#10b981',
            pointBorderColor: '#fff',
            pointBorderWidth: 2
          },
          {
            label: 'Part Mutuelle',
            data: partsMutuelle,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#f59e0b',
            pointBorderColor: '#fff',
            pointBorderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { 
            display: true,
            position: 'top',
            labels: {
              font: { size: 12 },
              padding: 15,
              usePointStyle: true
            }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 },
            callbacks: {
              label: (context) => {
                const value = context.parsed.y;
                return `${context.dataset.label}: ${(value || 0).toLocaleString('fr-FR')} FCFA`;
              }
            }
          }
        },
        scales: {
          x: { 
            grid: { display: false },
            ticks: { font: { size: 12 } }
          },
          y: { 
            grid: { color: 'rgba(0, 0, 0, 0.05)' },
            ticks: { 
              font: { size: 11 },
              callback: (value) => {
                return (value as number).toLocaleString('fr-FR');
              }
            },
            beginAtZero: true
          }
        }
      }
    });
  }
}

