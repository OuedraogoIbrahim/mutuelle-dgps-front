import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { createIcons, icons } from 'lucide';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { ActeMedicalPayeParBeneficiaire, CentreSante } from '../../models/acte-medical.models';

@Component({
  selector: 'app-actes-medicaux-payes-beneficiaires',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './actes-medicaux-payes-beneficiaires.html'
})
export class ActesMedicauxPayesBeneficiairesComponent implements OnInit, AfterViewInit {
  private acteMedicalService = inject(ActeMedicalService);

  // Signals
  actesMedicaux = signal<ActeMedicalPayeParBeneficiaire[]>([]);
  centresSante = signal<CentreSante[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  montantTotalPercu = signal(0);
  
  // Filtres
  selectedCentreSanteId = signal<string>('');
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
  
  // Modal remboursement
  showRembourserModal = signal(false);
  selectedActeForRemboursement = signal<ActeMedicalPayeParBeneficiaire | null>(null);
  isRemboursingInProgress = signal(false);
  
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

    this.acteMedicalService.getActesMedicauxPayesParBeneficiaires(
      page,
      this.pageSize(),
      'dateActe',
      'desc',
      this.selectedCentreSanteId() || undefined,
      this.dateDebut() || undefined,
      this.dateFin() || undefined
    ).subscribe({
      next: (response: any) => {
        this.actesMedicaux.set(response?.page?.content || []);
        this.montantTotalPercu.set(response?.montantTotalPercu || 0);
        this.currentPage.set(response?.page?.page?.number || 0);
        this.totalElements.set(response?.page?.page?.totalElements || 0);
        this.totalPages.set(response?.page?.page?.totalPages || 0);
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error: any) => {
        let message = 'Impossible de charger les actes médicaux payés par bénéficiaires.';
        if (error.status === 0) {
          message = 'Erreur de connexion au serveur backend. Vérifiez que le serveur est démarré.';
        } else if (error.status === 403) {
          message = 'Vous n\'avez pas les permissions pour accéder à cette ressource.';
        } else if (error.error?.message) {
          message = error.error.message;
        }
        
        this.errorMessage.set(message);
        this.actesMedicaux.set([]);
        this.isLoading.set(false);
      }
    });
  }

  get filteredCentres(): CentreSante[] {
    const search = this.searchCentre().toLowerCase();
    return this.centresSante().filter(centre =>
      centre.nom.toLowerCase().includes(search) ||
      centre.code?.toLowerCase().includes(search) ||
      centre.ville?.toLowerCase().includes(search)
    );
  }

  getSelectedCentre() {
    if (!this.selectedCentreSanteId()) return null;
    return this.centresSante().find(c => c.id === this.selectedCentreSanteId());
  }

  selectCentre(centre: CentreSante): void {
    this.selectedCentreSanteId.set(centre.id);
    this.showCentreDropdown.set(false);
    this.searchCentre.set('');
    setTimeout(() => createIcons({ icons }), 50);
  }

  toggleCentreDropdown(): void {
    if (!this.showCentreDropdown()) {
      this.showCentreDropdown.set(true);
      setTimeout(() => {
        const input = document.getElementById('search-centre-payes');
        input?.focus();
      }, 50);
    } else {
      this.showCentreDropdown.set(false);
    }
  }

  clearCentre(): void {
    this.selectedCentreSanteId.set('');
    this.showCentreDropdown.set(false);
    this.searchCentre.set('');
  }

  resetFilters(): void {
    this.selectedCentreSanteId.set('');
    this.dateDebut.set('');
    this.dateFin.set('');
    this.currentPage.set(0);
    this.showCentreDropdown.set(false);
    this.searchCentre.set('');
    this.loadActesMedicaux();
  }

  applyFilters(): void {
    this.currentPage.set(0);
    this.loadActesMedicaux();
  }

  openDetailsModal(acte: ActeMedicalPayeParBeneficiaire): void {
    // Naviguer vers le détail de l'acte payé par bénéficiaire
    window.location.href = `/actes-medicaux/${acte.id}?type=payes`;
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.set(this.currentPage() - 1);
      this.loadActesMedicaux(this.currentPage());
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadActesMedicaux(this.currentPage());
    }
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      this.loadActesMedicaux(page);
    }
  }

  openRembourserModal(acte: ActeMedicalPayeParBeneficiaire): void {
    this.selectedActeForRemboursement.set(acte);
    this.showRembourserModal.set(true);
  }

  confirmRembourser(): void {
    const acte = this.selectedActeForRemboursement();
    if (!acte) return;

    this.isRemboursingInProgress.set(true);
    this.acteMedicalService.marquerActeCommeRembourse(acte.id).subscribe({
      next: (response: any) => {
        this.cancelRembourser();
        this.loadActesMedicaux(this.currentPage());
      },
      error: (error: any) => {
        alert('Impossible de marquer l\'acte comme remboursé');
        this.isRemboursingInProgress.set(false);
      }
    });
  }

  cancelRembourser(): void {
    this.showRembourserModal.set(false);
    this.selectedActeForRemboursement.set(null);
    this.isRemboursingInProgress.set(false);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(value);
  }
}
