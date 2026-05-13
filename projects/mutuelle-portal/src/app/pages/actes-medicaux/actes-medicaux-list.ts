import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { ActeMedical, STATUT_ACTE_LABELS, STATUT_ACTE_COLORS, StatutActeMedical, CentreSante } from '../../models/acte-medical.models';
import { ActesMedicauxPayesBeneficiairesComponent } from './actes-medicaux-payes-beneficiaires';

@Component({
  selector: 'app-actes-medicaux-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ActesMedicauxPayesBeneficiairesComponent],
  templateUrl: './actes-medicaux-list.html'
})
export class ActesMedicauxListComponent implements OnInit, AfterViewInit {
  private acteMedicalService = inject(ActeMedicalService);

  // Signals
  actesMedicaux = signal<ActeMedical[]>([]);
  centresSante = signal<CentreSante[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  
  // Tab management
  currentTab = signal<'normaux' | 'payes'>('normaux');
  
  // Filtres
  selectedCentreSanteId = signal<string>('');
  selectedStatut = signal<string>('');
  dateDebut = signal<string>('');
  dateFin = signal<string>('');
  
  // Signaux de recherche pour select saisissable
  searchCentre = signal('');
  showCentreDropdown = signal(false);
  
  // Pagination
  currentPage = signal(0);
  pageSize = signal(20);
  totalElements = signal(0);
  totalPages = signal(0);
  
  // Statuts disponibles
  statuts = Object.values(StatutActeMedical);
  
  // Helper functions
  getStatutLabel = (statut: string) => STATUT_ACTE_LABELS[statut as keyof typeof STATUT_ACTE_LABELS] || statut;
  getStatutColor = (statut: string) => STATUT_ACTE_COLORS[statut as keyof typeof STATUT_ACTE_COLORS] || 'secondary';
  
  // Expose Math for template
  protected readonly Math = Math;

  ngOnInit(): void {
    this.loadCentresSante();
    this.loadActesMedicaux();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  loadCentresSante(): void {
    this.acteMedicalService.getCentresSanteAvecConventions().subscribe({
      next: (centres: any) => {
        // S'assurer que centres est un tableau
        this.centresSante.set(Array.isArray(centres) ? centres : []);
      },
      error: (error: any) => {
        this.centresSante.set([]);
      }
    });
  }

  loadActesMedicaux(page: number = 0): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.acteMedicalService.getActesMedicaux(
      page,
      this.pageSize(),
      'dateActe,desc',
      this.selectedCentreSanteId() || undefined,
      this.selectedStatut() || undefined,
      this.dateDebut() || undefined,
      this.dateFin() || undefined
    ).subscribe({
      next: (response: any) => {
        // S'assurer que response.content est un tableau
        this.actesMedicaux.set(response?.content || []);
        this.currentPage.set(response?.page?.number || 0);
        this.totalElements.set(response?.page?.totalElements || 0);
        this.totalPages.set(response?.page?.totalPages || 0);
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error: any) => {
        
        let message = 'Impossible de charger les actes médicaux.';
        if (error.status === 0) {
          message = 'Le serveur backend n\'est pas accessible.';
        } else if (error.status === 404) {
          message = 'Endpoint API non trouvé.';
        } else if (error.status === 401 || error.status === 403) {
          message = 'Accès non autorisé. Veuillez vous reconnecter.';
        } else if (error.error?.message) {
          message = error.error.message;
        }
        
        this.errorMessage.set(message);
        this.isLoading.set(false);
      }
    });
  }

  onPageChange(page: number): void {
    this.loadActesMedicaux(page);
  }

  applyFilters(): void {
    this.loadActesMedicaux(0);
  }

  resetFilters(): void {
    this.selectedCentreSanteId.set('');
    this.selectedStatut.set('');
    this.dateDebut.set('');
    this.dateFin.set('');
    this.loadActesMedicaux(0);
  }

  getStatutBadgeClass(statut: string): string {
    const color = this.getStatutColor(statut);
    const colorClasses: Record<string, string> = {
      'warning': 'bg-warning/10 text-warning',
      'success': 'bg-success/10 text-success',
      'danger': 'bg-danger/10 text-danger',
      'primary': 'bg-primary/10 text-primary'
    };
    return colorClasses[color] || 'bg-slate-100 text-slate-600';
  }

  // Méthodes pour le select saisissable centre de santé
  get filteredCentres(): CentreSante[] {
    const search = this.searchCentre().toLowerCase();
    if (!search) return this.centresSante();
    return this.centresSante().filter(c => 
      c.nom?.toLowerCase().includes(search)
    );
  }

  selectCentre(centre: CentreSante): void {
    this.selectedCentreSanteId.set(String(centre.id));
    this.showCentreDropdown.set(false);
    this.searchCentre.set('');
    setTimeout(() => createIcons({ icons }), 50);
  }

  toggleCentreDropdown(): void {
    this.showCentreDropdown.set(!this.showCentreDropdown());
    if (this.showCentreDropdown()) {
      setTimeout(() => {
        const input = document.getElementById('search-centre-actes');
        input?.focus();
        createIcons({ icons });
      }, 100);
    }
  }

  clearCentre(): void {
    this.selectedCentreSanteId.set('');
    this.searchCentre.set('');
  }

  getSelectedCentre(): CentreSante | undefined {
    const id = this.selectedCentreSanteId();
    if (!id) return undefined;
    return this.centresSante().find(c => String(c.id) === id);
  }

  switchTab(tab: 'normaux' | 'payes'): void {
    this.currentTab.set(tab);
    setTimeout(() => createIcons({ icons }), 100);
  }
}
