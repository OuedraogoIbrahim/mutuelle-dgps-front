import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { NotificationService } from 'ui-kit';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { ActeMedicalInterMutualite, ActeMedicalInterMutualitePageResponse } from '../../models/acte-medical.models';

@Component({
  selector: 'app-actes-inter-mutualite-beneficiaire',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './actes-inter-mutualite-beneficiaire.html'
})
export class ActesInterMutualiteBeneficiaireComponent implements OnInit, AfterViewInit {
  private acteMedicalService = inject(ActeMedicalService);
  private notificationService = inject(NotificationService);

  // Expose Math for template usage
  Math = Math;

  // Data
  actes = signal<ActeMedicalInterMutualite[]>([]);
  isLoading = signal(false);

  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);

  // Filters
  statusFilter = signal<string>('');
  dateDebutFilter = signal<string>('');
  dateFinFilter = signal<string>('');

  // Detail modal
  selectedActe = signal<ActeMedicalInterMutualite | null>(null);
  showDetailModal = signal(false);

  // Status labels and colors
  statusLabels: Record<string, string> = {
    'EN_ATTENTE': 'En attente',
    'ENREGISTRE': 'Enregistré',
    'VALIDE': 'Validé',
    'REMBOURSE': 'Remboursé',
    'REJETE': 'Rejeté'
  };

  statusColors: Record<string, string> = {
    'EN_ATTENTE': 'bg-yellow-100 text-yellow-800',
    'ENREGISTRE': 'bg-blue-100 text-blue-800',
    'VALIDE': 'bg-green-100 text-green-800',
    'REMBOURSE': 'bg-purple-100 text-purple-800',
    'REJETE': 'bg-red-100 text-red-800'
  };

  ngOnInit(): void {
    this.loadActes();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  loadActes(): void {
    this.isLoading.set(true);
    
    this.acteMedicalService.getActesInterMutuelleBeneficiaire(
      this.currentPage(),
      this.pageSize(),
      'dateActe',
      'desc',
      undefined,
      undefined,
      this.statusFilter() || undefined,
      this.dateDebutFilter() || undefined,
      this.dateFinFilter() || undefined
    ).subscribe({
      next: (response: ActeMedicalInterMutualitePageResponse) => {
        this.actes.set(response.content);
        this.totalPages.set(response.page.totalPages);
        this.totalElements.set(response.page.totalElements);
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error: any) => {
        this.notificationService.error('Erreur lors du chargement des actes');
        this.isLoading.set(false);
      }
    });
  }

  showDetail(acte: ActeMedicalInterMutualite): void {
    this.selectedActe.set(acte);
    this.showDetailModal.set(true);
    setTimeout(() => createIcons({ icons }), 100);
  }

  closeDetailModal(): void {
    this.showDetailModal.set(false);
    this.selectedActe.set(null);
  }

  applyFilters(): void {
    this.currentPage.set(0);
    this.loadActes();
  }

  resetFilters(): void {
    this.statusFilter.set('');
    this.dateDebutFilter.set('');
    this.dateFinFilter.set('');
    this.currentPage.set(0);
    this.loadActes();
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      this.loadActes();
    }
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.set(this.currentPage() - 1);
      this.loadActes();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadActes();
    }
  }

  calculateTotalLignes(): number {
    return this.selectedActe()?.lignes?.length || 0;
  }
}
