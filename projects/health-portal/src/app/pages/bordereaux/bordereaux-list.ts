import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { BordereauService } from '../../services/bordereau.service';
import { Bordereau, Mutuelle, StatutBordereau, STATUT_BORDEREAU_LABELS, STATUT_BORDEREAU_COLORS } from '../../models/bordereau.models';

@Component({
  selector: 'app-bordereaux-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bordereaux-list.html'
})
export class BordereauxList implements OnInit, AfterViewInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private bordereauService = inject(BordereauService);

  // DonnÃ©es
  bordereaux = signal<Bordereau[]>([]);
  mutuelles = signal<Mutuelle[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  
  // Filtres
  selectedMutuelleId = signal<string>('');
  selectedStatut = signal<string>('');
  dateDebut = signal<string>('');
  dateFin = signal<string>('');
  
  // Pagination
  currentPage = signal(0);
  pageSize = signal(20);
  totalElements = signal(0);
  totalPages = signal(0);
  
  // Statuts disponibles
  statuts = Object.values(StatutBordereau);
  
  // Helper functions
  getStatutLabel = (statut: string) => STATUT_BORDEREAU_LABELS[statut as keyof typeof STATUT_BORDEREAU_LABELS] || statut;
  getStatutColor = (statut: string) => STATUT_BORDEREAU_COLORS[statut as keyof typeof STATUT_BORDEREAU_COLORS] || 'secondary';
  
  // Expose Math for template
  protected readonly Math = Math;

  ngOnInit(): void {
    // RÃ©cupÃ©rer le mutuelleId depuis les query params si prÃ©sent
    const mutuelleId = this.route.snapshot.queryParams['mutuelleId'];
    if (mutuelleId) {
      this.selectedMutuelleId.set(mutuelleId);
    }
    
    this.loadMutuelles();
    this.loadBordereaux();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  loadMutuelles(): void {
    this.bordereauService.getMutuelles().subscribe({
      next: (response) => {
        this.mutuelles.set(response.content);
      },
      error: (error) => {
      }
    });
  }

  loadBordereaux(page: number = 0): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.bordereauService.getBordereaux(
      page,
      this.pageSize(),
      'createdAt',
      'desc',
      this.selectedMutuelleId() || undefined,
      this.selectedStatut() || undefined,
      this.dateDebut() || undefined,
      this.dateFin() || undefined
    ).subscribe({
      next: (response) => {
        this.bordereaux.set(response.content);
        this.currentPage.set(response.number);
        this.totalElements.set(response.totalElements);
        this.totalPages.set(response.totalPages);
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error) => {
        
        let message = 'Impossible de charger les bordereaux.';
        if (error.status === 0) {
          message = 'Le serveur backend n\'est pas accessible.';
        } else if (error.error?.message) {
          message = error.error.message;
        }
        
        this.errorMessage.set(message);
        this.isLoading.set(false);
      }
    });
  }

  onPageChange(page: number): void {
    this.loadBordereaux(page);
  }

  applyFilters(): void {
    this.loadBordereaux(0);
  }

  resetFilters(): void {
    this.selectedMutuelleId.set('');
    this.selectedStatut.set('');
    this.dateDebut.set('');
    this.dateFin.set('');
    this.loadBordereaux(0);
  }

  viewBordereau(bordereauId: string): void {
    this.router.navigate(['/bordereaux', bordereauId]);
  }

  createBordereau(): void {
    this.router.navigate(['/bordereaux', 'nouveau']);
  }
}

