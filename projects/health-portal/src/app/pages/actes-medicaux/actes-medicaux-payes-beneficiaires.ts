import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { ActeMedicalPayeParBeneficiaire, Mutuelle } from '../../models/acte-medical.models';

@Component({
  selector: 'app-actes-medicaux-payes-beneficiaires',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './actes-medicaux-payes-beneficiaires.html'
})
export class ActesMedicauxPayesBeneficiairesComponent implements OnInit, AfterViewInit {
  private router = inject(Router);
  private acteMedicalService = inject(ActeMedicalService);

  // Signals
  actesMedicaux = signal<ActeMedicalPayeParBeneficiaire[]>([]);
  mutuelles = signal<Mutuelle[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  montantTotalPercu = signal(0);
  
  // Filtres
  selectedMutuelleId = signal<string>('');
  dateDebut = signal<string>('');
  dateFin = signal<string>('');
  
  // Pagination
  currentPage = signal(0);
  pageSize = signal(20);
  totalElements = signal(0);
  totalPages = signal(0);
  
  // Expose Math for template
  protected readonly Math = Math;

  ngOnInit(): void {
    this.loadMutuelles();
    this.loadActesMedicaux();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  loadMutuelles(): void {
    this.acteMedicalService.getMutuelles().subscribe({
      next: (response) => {
        this.mutuelles.set(response.content);
      },
      error: (error) => {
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
      this.selectedMutuelleId() || undefined,
      this.dateDebut() || undefined,
      this.dateFin() || undefined
    ).subscribe({
      next: (response) => {
        this.actesMedicaux.set(response.page.content);
        this.montantTotalPercu.set(response.montantTotalPercu);
        this.currentPage.set(response.page.number);
        this.totalElements.set(response.page.totalElements);
        this.totalPages.set(response.page.totalPages);
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error) => {
        
        let message = 'Impossible de charger les actes mÃ©dicaux payÃ©s.';
        if (error.status === 0) {
          message = 'Le serveur backend n\'est pas accessible. Veuillez dÃ©marrer le serveur backend.';
        } else if (error.status === 404) {
          message = 'Endpoint API non trouvÃ©. Veuillez vÃ©rifier que l\'API backend est configurÃ©e correctement.';
        } else if (error.status === 401 || error.status === 403) {
          message = 'AccÃ¨s non autorisÃ©. Veuillez vous reconnecter.';
        } else if (error.error?.message) {
          message = error.error.message;
        }
        
        this.errorMessage.set(message);
        this.isLoading.set(false);
      }
    });
  }

  resetFilters(): void {
    this.selectedMutuelleId.set('');
    this.dateDebut.set('');
    this.dateFin.set('');
    this.currentPage.set(0);
    this.loadActesMedicaux(0);
  }

  applyFilters(): void {
    this.currentPage.set(0);
    this.loadActesMedicaux(0);
  }

  openDetailsModal(acte: ActeMedicalPayeParBeneficiaire): void {
    this.router.navigate([`/actes-medicaux/${acte.id}`], {
      queryParams: { type: 'payes' }
    });
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.loadActesMedicaux(this.currentPage() - 1);
      window.scrollTo(0, 0);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.loadActesMedicaux(this.currentPage() + 1);
      window.scrollTo(0, 0);
    }
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages()) {
      this.loadActesMedicaux(page);
      window.scrollTo(0, 0);
    }
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }
}

