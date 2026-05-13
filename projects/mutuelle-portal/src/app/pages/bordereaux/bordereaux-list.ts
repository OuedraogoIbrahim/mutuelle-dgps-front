import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BordereauService, BordereauFilters } from '../../services/bordereau.service';
import { Bordereau, StatutBordereau, STATUT_BORDEREAU_LABELS, STATUT_BORDEREAU_COLORS } from '../../models/bordereau.models';

@Component({
  selector: 'app-bordereaux-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './bordereaux-list.html'
})
export class BordereauxListComponent implements OnInit {
  private bordereauService = inject(BordereauService);
  private router = inject(Router);

  bordereaux = signal<Bordereau[]>([]);
  loading = signal(false);
  
  // Pagination
  currentPage = signal(0);
  pageSize = signal(20);
  totalElements = signal(0);
  totalPages = signal(0);

  // Filtres
  statut = signal<string>('');
  dateDebut = signal<string>('');
  dateFin = signal<string>('');

  // Statuts disponibles
  statutOptions = Object.values(StatutBordereau);
  getStatutLabel = (statut: StatutBordereau) => STATUT_BORDEREAU_LABELS[statut];
  getStatutColor = (statut: StatutBordereau) => STATUT_BORDEREAU_COLORS[statut];

  ngOnInit() {
    this.loadBordereaux();
  }

  loadBordereaux() {
    this.loading.set(true);

    const filters: BordereauFilters = {
      page: this.currentPage(),
      size: this.pageSize()
    };

    if (this.statut()) {
      filters.statut = this.statut();
    }
    if (this.dateDebut()) {
      filters.dateDebut = this.dateDebut();
    }
    if (this.dateFin()) {
      filters.dateFin = this.dateFin();
    }

    this.bordereauService.getBordereaux(filters).subscribe({
      next: (response) => {
        this.bordereaux.set(response.content);
        this.totalElements.set(response.totalElements);
        this.totalPages.set(response.totalPages);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
      }
    });
  }

  rechercher() {
    this.currentPage.set(0);
    this.loadBordereaux();
  }

  resetFilters() {
    this.statut.set('');
    this.dateDebut.set('');
    this.dateFin.set('');
    this.currentPage.set(0);
    this.loadBordereaux();
  }

  nextPage() {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(p => p + 1);
      this.loadBordereaux();
    }
  }

  previousPage() {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1);
      this.loadBordereaux();
    }
  }

  viewDetails(bordereau: Bordereau) {
    this.router.navigate(['/bordereaux', bordereau.id]);
  }
}
