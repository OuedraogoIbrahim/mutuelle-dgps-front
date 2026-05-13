import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BeneficiaireService, Beneficiaire, BeneficiaireFilters } from '../../services/beneficiaire.service';
import { MutuelleService } from '../../services/mutuelle.service';

@Component({
  selector: 'app-beneficiaires-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './beneficiaires-list.html'
})
export class BeneficiairesListComponent implements OnInit {
  private beneficiaireService = inject(BeneficiaireService);
  private mutuelleService = inject(MutuelleService);
  private router = inject(Router);

  // Signals
  beneficiaires = signal<Beneficiaire[]>([]);
  mutuelles = signal<any[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  
  // Searchable select mutuelle
  searchMutuelle = signal('');
  showMutuelleDropdown = signal(false);
  
  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalElements = signal(0);
  totalPages = signal(0);
  
  // Filtres
  filterMutuelleId = signal<string>('');
  filterNom = signal<string>('');
  filterPrenom = signal<string>('');
  filterDateDebut = signal<string>('');
  filterDateFin = signal<string>('');

  // Computed pour filtrer les mutuelles
  filteredMutuelles = computed(() => {
    const search = this.searchMutuelle().toLowerCase();
    if (!search) return this.mutuelles();
    return this.mutuelles().filter(m => m.nom.toLowerCase().includes(search));
  });

  ngOnInit(): void {
    this.loadMutuelles();
    this.loadBeneficiaires();
  }

  loadMutuelles(): void {
    this.mutuelleService.getMutuelles(0, 1000).subscribe({
      next: (response: any) => {
        this.mutuelles.set(response.content);
      },
      error: (error: any) => {
      }
    });
  }

  loadBeneficiaires(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const filters: BeneficiaireFilters = {
      page: this.currentPage(),
      size: this.pageSize(),
      mutuelleId: this.filterMutuelleId() || undefined,
      nom: this.filterNom() || undefined,
      prenom: this.filterPrenom() || undefined,
      dateAdhesionDebut: this.filterDateDebut() || undefined,
      dateAdhesionFin: this.filterDateFin() || undefined
    };

    this.beneficiaireService.getBeneficiaires(filters).subscribe({
      next: (response) => {
        this.beneficiaires.set(response.content);
        this.totalElements.set(response.page.totalElements);
        this.totalPages.set(response.page.totalPages);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Erreur lors du chargement des bÃ©nÃ©ficiaires');
        this.isLoading.set(false);
      }
    });
  }

  applyFilters(): void {
    this.currentPage.set(0);
    this.loadBeneficiaires();
  }

  resetFilters(): void {
    this.filterMutuelleId.set('');
    this.filterNom.set('');
    this.filterPrenom.set('');
    this.filterDateDebut.set('');
    this.filterDateFin.set('');
    this.currentPage.set(0);
    this.loadBeneficiaires();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadBeneficiaires();
  }

  viewDetails(beneficiaire: Beneficiaire): void {
    this.router.navigate(['/beneficiaires', beneficiaire.id], {
      queryParams: { type: beneficiaire.type }
    });
  }

  // MÃ©thodes pour searchable select mutuelle
  selectMutuelle(mutuelle: any) {
    this.filterMutuelleId.set(mutuelle.id);
    this.searchMutuelle.set('');
    this.showMutuelleDropdown.set(false);
  }

  toggleMutuelleDropdown() {
    this.showMutuelleDropdown.set(!this.showMutuelleDropdown());
    if (this.showMutuelleDropdown()) {
      this.searchMutuelle.set('');
    }
  }

  clearMutuelle() {
    this.filterMutuelleId.set('');
    this.searchMutuelle.set('');
    this.showMutuelleDropdown.set(false);
  }

  getSelectedMutuelle(): string {
    if (!this.filterMutuelleId()) return '';
    const mutuelle = this.mutuelles().find(m => m.id === this.filterMutuelleId());
    return mutuelle?.nom || '';
  }

  getTypeBadgeClass(type: string): string {
    return type === 'ADHERENT' 
      ? 'bg-blue-100 text-blue-800' 
      : 'bg-purple-100 text-purple-800';
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case 'ACTIF': return 'bg-success/10 text-success';
      case 'INACTIF': return 'bg-slate-100 text-slate-600';
      case 'SUSPENDU': return 'bg-danger/10 text-danger';
      default: return 'bg-slate-100 text-slate-600';
    }
  }

  getStatutCotisanteBadgeClass(statut: string): string {
    switch (statut) {
      case 'Ã  jour': return 'bg-green-100 text-green-800';
      case 'non Ã  jour': return 'bg-orange-100 text-orange-800';
      default: return 'bg-slate-100 text-slate-600';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'â€”';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  }
}

