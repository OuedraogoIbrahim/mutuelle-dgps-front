import { Component, signal, inject, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ActualiteService, Actualite, StatutActualite } from '@mutuelle/core';
import { NotificationService } from 'ui-kit';

@Component({
  selector: 'app-actualite-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './actualite-list.html'
})
export class ActualiteListComponent implements OnInit, AfterViewInit {
  private actualiteService = inject(ActualiteService);
  private notificationService = inject(NotificationService);

  actualites = signal<Actualite[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  // Pagination
  currentPage = signal(0);
  totalPages = signal(0);
  totalItems = signal(0);
  pageSize = 10;

  // Filtres
  selectedStatut = signal<StatutActualite | undefined>(undefined);
  statutOptions: { label: string; value: StatutActualite | undefined }[] = [
    { label: 'Tous', value: undefined },
    { label: 'Brouillon', value: 'BROUILLON' },
    { label: 'Soumis', value: 'SOUMIS' },
    { label: 'Publié', value: 'PUBLIE' },
    { label: 'Archivé', value: 'ARCHIVE' }
  ];

  // Modals
  showDeleteModal = signal(false);
  showDetailsModal = signal(false);
  selectedActualite = signal<Actualite | null>(null);

  ngOnInit(): void {
    this.loadActualites();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      createIcons({ icons });
    }, 100);
  }

  loadActualites(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.actualiteService.getActualites(this.currentPage(), this.pageSize, this.selectedStatut()).subscribe({
      next: (response) => {
        this.actualites.set(response?.content || []);
        this.totalPages.set(response?.page?.totalPages || 0);
        this.totalItems.set(response?.page?.totalElements || 0);
        this.currentPage.set(response?.page?.number || 0);
        this.isLoading.set(false);

        setTimeout(() => {
          createIcons({ icons });
        }, 100);
      },
      error: (error) => {
        this.errorMessage.set(error.error?.message || 'Erreur lors du chargement des actualités');
        this.isLoading.set(false);
      },
      complete: () => {
        // S'assurer que le loader est désactivé même si quelque chose se passe mal
        this.isLoading.set(false);
      }
    });
  }

  filterByStatut(statut: StatutActualite | undefined): void {
    this.selectedStatut.set(statut);
    this.currentPage.set(0);
    this.loadActualites();
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.set(this.currentPage() - 1);
      this.loadActualites();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadActualites();
    }
  }

  openDetailsModal(actualite: Actualite): void {
    this.selectedActualite.set(actualite);
    this.showDetailsModal.set(true);
  }

  closeDetailsModal(): void {
    this.showDetailsModal.set(false);
    this.selectedActualite.set(null);
  }

  openDeleteModal(actualite: Actualite): void {
    this.selectedActualite.set(actualite);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.selectedActualite.set(null);
  }

  confirmDelete(): void {
    const actualite = this.selectedActualite();
    if (!actualite) return;

    this.actualiteService.deleteActualite(actualite.id).subscribe({
      next: () => {
        this.notificationService.success('Actualité supprimée avec succès');
        this.closeDeleteModal();
        this.loadActualites();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de la suppression de l\'actualité');
      }
    });
  }

  soumettreActualite(actualite: Actualite): void {
    if (actualite.statut !== 'BROUILLON') {
      this.notificationService.warning('Seules les actualités en brouillon peuvent être soumises');
      return;
    }

    this.actualiteService.soumettreActualite(actualite.id).subscribe({
      next: () => {
        this.notificationService.success('Actualité soumise avec succès');
        this.loadActualites();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de la soumission de l\'actualité');
      }
    });
  }

  getStatutBadgeClass(statut: StatutActualite): string {
    switch (statut) {
      case 'BROUILLON':
        return 'bg-slate-100 text-slate-600';
      case 'SOUMIS':
        return 'bg-blue-100 text-blue-600';
      case 'PUBLIE':
        return 'bg-success/10 text-success';
      case 'ARCHIVE':
        return 'bg-slate-200 text-slate-500';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  }

  canEdit(actualite: Actualite): boolean {
    return actualite.statut === 'BROUILLON' || actualite.statut === 'SOUMIS';
  }

  canDelete(actualite: Actualite): boolean {
    return actualite.statut === 'BROUILLON';
  }

  canSoumettre(actualite: Actualite): boolean {
    return actualite.statut === 'BROUILLON';
  }
}
