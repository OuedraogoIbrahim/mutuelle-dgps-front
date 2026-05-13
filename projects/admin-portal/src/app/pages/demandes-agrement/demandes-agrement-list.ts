import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  DemandeAgrementAdminService,
  DemandeAgrement,
  StatutDemandeAgrement,
  STATUT_DEMANDE_LABELS,
  STATUT_COLORS,
  TYPE_MUTUELLE_LABELS,
  PagedDemandesAgrement
} from '@mutuelle/core';

@Component({
  selector: 'app-demandes-agrement-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './demandes-agrement-list.html',
  styleUrl: './demandes-agrement-list.css'
})
export class DemandesAgrementListComponent implements OnInit {
  private demandeService = inject(DemandeAgrementAdminService);
  private cdr = inject(ChangeDetectorRef);

  // Signals
  demandes = signal<DemandeAgrement[]>([]);
  loading = signal(false);
  error = signal('');

  // Pagination
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;

  // Filtres
  selectedStatut: StatutDemandeAgrement | '' = '';
  searchQuery = '';

  // Constantes pour le template
  statutLabels = STATUT_DEMANDE_LABELS;
  statutColors = STATUT_COLORS;
  typeMutuelleLabels = TYPE_MUTUELLE_LABELS;
  Math = Math;

  // Liste des statuts pour le filtre
  statuts = Object.entries(STATUT_DEMANDE_LABELS).map(([value, label]) => ({
    value,
    label
  }));

  ngOnInit() {
    this.loadDemandes();
  }

  loadDemandes() {
    this.loading.set(true);
    this.error.set('');

    const statut = this.selectedStatut || undefined;

    this.demandeService.listerDemandes(
      this.page, 
      this.size, 
      this.searchQuery.trim() || undefined,
      statut as StatutDemandeAgrement
    ).subscribe({
      next: (response: PagedDemandesAgrement) => {
        this.demandes.set(response.data);
        this.totalElements = response.totalItems;
        this.totalPages = response.totalPages;
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error.set('Erreur lors du chargement des demandes');
        this.loading.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  onSearch() {
    this.page = 0;
    this.loadDemandes();
  }

  resetFilters() {
    this.searchQuery = '';
    this.selectedStatut = '';
    this.page = 0;
    this.loadDemandes();
  }

  goToPage(pageNumber: number) {
    this.page = pageNumber;
    this.loadDemandes();
  }

  previousPage() {
    if (this.page > 0) {
      this.page--;
      this.loadDemandes();
    }
  }

  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadDemandes();
    }
  }

  getStatutBadgeClass(statut: StatutDemandeAgrement): string {
    return `px-3 py-1 rounded-full text-xs font-medium ${this.statutColors[statut]}`;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  getDocumentsCount(demande: DemandeAgrement): string {
    const count = demande.documents?.length || 0;
    return `${count}/6`;
  }

  hasAllDocuments(demande: DemandeAgrement): boolean {
    return (demande.documents?.length || 0) >= 6;
  }
}

