import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BordereauInterMutuelleService } from '../../services/bordereau-inter-mutuelle.service';
import { NotificationService } from 'ui-kit';
import { FormatAmountPipe } from '../../pipes/format-amount.pipe';
import { 
  BordereauInterMutuelle, 
  StatutBordereauInterMutuelle,
  STATUT_BORDEREAU_INTER_LABELS,
  STATUT_BORDEREAU_INTER_COLORS,
  CreateBordereauInterMutuelleRequest
} from '../../models/bordereau-inter-mutuelle.models';

@Component({
  selector: 'app-bordereau-prestataire',
  standalone: true,
  imports: [CommonModule, FormsModule, FormatAmountPipe],
  templateUrl: './bordereau-prestataire.html'
})
export class BordereauPrestatairesComponent implements OnInit {
  private bordereauService = inject(BordereauInterMutuelleService);
  private notificationService = inject(NotificationService);

  // Expose Math for template usage
  Math = Math;

  // Données
  bordereaux = signal<BordereauInterMutuelle[]>([]);
  
  // États
  isLoading = signal(false);
  isGenerating = signal(false);
  currentPage = signal(0);
  pageSize = signal(20);
  totalPages = signal(0);
  totalElements = signal(0);

  // Filtres
  filtreStatut = signal<string>('');
  filtreDebut = signal<string>('');
  filtreFin = signal<string>('');

  // Génération de bordereau
  showGenerateModal = signal(false);
  generateDateDebut = signal<string>('');
  generateDateFin = signal<string>('');

  // Modale détail
  showDetailModal = signal(false);
  selectedBordereau = signal<BordereauInterMutuelle | null>(null);

  getStatutLabel = (statut: StatutBordereauInterMutuelle) => STATUT_BORDEREAU_INTER_LABELS[statut];
  getStatutColor = (statut: StatutBordereauInterMutuelle) => STATUT_BORDEREAU_INTER_COLORS[statut];

  ngOnInit(): void {
    this.loadBordereaux();
  }

  loadBordereaux(): void {
    this.isLoading.set(true);
    
    this.bordereauService.listBordereuxPrestataire(
      this.currentPage(),
      this.pageSize(),
      'dateCreation',
      'desc',
      this.filtreStatut() || undefined,
      this.filtreDebut() || undefined,
      this.filtreFin() || undefined
    ).subscribe({
      next: (response) => {
        this.bordereaux.set(response.content);
        this.totalElements.set(response.page.totalElements);
        this.totalPages.set(response.page.totalPages);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du chargement des bordereaux');
        this.isLoading.set(false);
      }
    });
  }

  generateBordereau(): void {
    if (!this.generateDateDebut() || !this.generateDateFin()) {
      this.notificationService.error('Veuillez sélectionner une période');
      return;
    }

    if (new Date(this.generateDateFin()) < new Date(this.generateDateDebut())) {
      this.notificationService.error('La date de fin doit être après la date de début');
      return;
    }

    this.isGenerating.set(true);

    const request: CreateBordereauInterMutuelleRequest = {
      dateDebut: this.generateDateDebut(),
      dateFin: this.generateDateFin()
    };

    this.bordereauService.createBordereau(request).subscribe({
      next: (response) => {
        this.notificationService.success('Bordereau créé avec succès');
        this.showGenerateModal.set(false);
        this.generateDateDebut.set('');
        this.generateDateFin.set('');
        this.currentPage.set(0);
        this.loadBordereaux();
      },
      error: (error) => {
        const errorMessage = error.error?.message || 'Erreur lors de la création du bordereau';
        this.notificationService.error(errorMessage);
        this.isGenerating.set(false);
      }
    });
  }

  submitBordereau(bordereauId: string): void {
    if (!confirm('Êtes-vous sûr de vouloir soumettre ce bordereau ?')) {
      return;
    }

    this.bordereauService.submitBordereau(bordereauId).subscribe({
      next: (response) => {
        this.notificationService.success('Bordereau soumis avec succès');
        this.loadBordereaux();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de la soumission du bordereau');
      }
    });
  }

  openDetailModal(bordereau: BordereauInterMutuelle): void {
    this.selectedBordereau.set(bordereau);
    this.showDetailModal.set(true);
  }

  closeDetailModal(): void {
    this.showDetailModal.set(false);
    this.selectedBordereau.set(null);
  }

  applyFilters(): void {
    this.currentPage.set(0);
    this.loadBordereaux();
  }

  resetFilters(): void {
    this.filtreStatut.set('');
    this.filtreDebut.set('');
    this.filtreFin.set('');
    this.currentPage.set(0);
    this.loadBordereaux();
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.set(this.currentPage() - 1);
      this.loadBordereaux();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadBordereaux();
    }
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadBordereaux();
  }
}
