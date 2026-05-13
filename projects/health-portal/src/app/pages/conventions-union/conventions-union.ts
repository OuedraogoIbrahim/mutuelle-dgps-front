import { Component, OnInit, inject, signal, computed, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { createIcons, icons } from 'lucide';
import { ConventionUnionService } from '../../services/convention-union.service';
import { ConventionUnionCentreSanteResponse, ConventionUnionFilters } from '../../models/convention-union.model';

@Component({
  selector: 'app-conventions-union',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './conventions-union.html',
  styleUrl: './conventions-union.css'
})
export class ConventionsUnionComponent implements OnInit, AfterViewInit {
  private conventionUnionService = inject(ConventionUnionService);

  // State
  conventions = signal<ConventionUnionCentreSanteResponse[]>([]);
  loading = signal(true);
  error = signal('');
  successMessage = signal('');

  // Pagination
  currentPage = signal(0);
  pageSize = signal(20);
  totalElements = signal(0);
  totalPages = computed(() => Math.ceil(this.totalElements() / this.pageSize()));

  // Filters
  filterReference = signal('');
  filterUnionId = signal('');
  filterDateDebutMin = signal('');
  filterDateDebutMax = signal('');
  filterEstActif = signal<boolean | null>(null);

  // Expose Math for template
  protected readonly Math = Math;

  ngOnInit() {
    this.loadConventions();
  }

  ngAfterViewInit() {
    setTimeout(() => createIcons({ icons }), 100);
  }

  /**
   * Charge les conventions avec les filtres actuels
   */
  loadConventions() {
    this.loading.set(true);
    this.error.set('');

    const filters: ConventionUnionFilters = {
      page: this.currentPage(),
      size: this.pageSize(),
      sort: 'dateDebut,desc'
    };

    if (this.filterReference()) {
      filters.reference = this.filterReference();
    }
    if (this.filterUnionId()) {
      filters.unionId = this.filterUnionId();
    }
    if (this.filterDateDebutMin()) {
      filters.dateDebutMin = this.filterDateDebutMin();
    }
    if (this.filterDateDebutMax()) {
      filters.dateDebutMax = this.filterDateDebutMax();
    }
    if (this.filterEstActif() !== null) {
      filters.estActif = this.filterEstActif() ?? undefined;
    }

    this.conventionUnionService.getConventionsUnion(filters).subscribe({
      next: (response) => {
        this.conventions.set(response.data);
        this.totalElements.set(response.totalItems);
        this.loading.set(false);
      },
      error: (error) => {
        this.error.set('Erreur lors du chargement des conventions. Veuillez rÃ©essayer.');
        this.loading.set(false);
      }
    });
  }

  /**
   * Applique les filtres et rÃ©initialise la pagination
   */
  applyFilters() {
    this.currentPage.set(0);
    this.loadConventions();
  }

  /**
   * RÃ©initialise tous les filtres
   */
  resetFilters() {
    this.filterReference.set('');
    this.filterUnionId.set('');
    this.filterDateDebutMin.set('');
    this.filterDateDebutMax.set('');
    this.filterEstActif.set(null);
    this.currentPage.set(0);
    this.loadConventions();
  }

  /**
   * Va Ã  la page spÃ©cifiÃ©e
   */
  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      this.loadConventions();
    }
  }

  /**
   * TÃ©lÃ©charge le fichier d'une convention
   */
  downloadFile(convention: ConventionUnionCentreSanteResponse) {
    if (!convention.fichierConvention) {
      this.error.set('Aucun fichier associÃ© Ã  cette convention.');
      return;
    }

    this.conventionUnionService.downloadConventionFile(convention.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `convention_${convention.reference}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.successMessage.set('Fichier tÃ©lÃ©chargÃ© avec succÃ¨s');
        setTimeout(() => this.successMessage.set(''), 4000);
      },
      error: (error) => {
        this.error.set('Erreur lors du tÃ©lÃ©chargement du fichier.');
      }
    });
  }

  /**
   * Formate une date
   */
  formatDate(dateStr: string): string {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  }

  /**
   * Retourne la classe CSS pour le badge de statut
   */
  getStatusBadgeClass(estActif: boolean): string {
    return estActif
      ? 'bg-green-100 text-green-800'
      : 'bg-slate-100 text-slate-800';
  }

  /**
   * Retourne le texte du statut
   */
  getStatusText(estActif: boolean): string {
    return estActif ? 'Actif' : 'Inactif';
  }
}

