import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StatistiquesMutuelleService, StatistiquesMutuelle } from '../../services/statistiques-mutuelle.service';
import { MutuelleService } from '../../services/mutuelle.service';

@Component({
  selector: 'app-statistiques-mutuelle',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './statistiques-mutuelle.html'
})
export class StatistiquesMutuelleComponent implements OnInit {
  private statistiquesService = inject(StatistiquesMutuelleService);
  private mutuelleService = inject(MutuelleService);

  // Signals
  mutuelles = signal<any[]>([]);
  statistiques = signal<StatistiquesMutuelle | null>(null);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  
  // Select recherchable mutuelle
  selectedMutuelleId = signal<string>('');
  searchMutuelle = signal('');
  showMutuelleDropdown = signal(false);

  // Computed pour filtrer les mutuelles
  filteredMutuelles = computed(() => {
    const search = this.searchMutuelle().toLowerCase();
    if (!search) return this.mutuelles();
    return this.mutuelles().filter(m => m.nom.toLowerCase().includes(search));
  });

  ngOnInit(): void {
    this.loadMutuelles();
  }

  loadMutuelles(): void {
    this.mutuelleService.getMutuelles(0, 1000).subscribe({
      next: (response: any) => {
        this.mutuelles.set(response.content);
      },
      error: (error: any) => {
        this.errorMessage.set('Erreur lors du chargement des mutuelles');
      }
    });
  }

  loadStatistiques(): void {
    const mutuelleId = this.selectedMutuelleId();
    if (!mutuelleId) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.statistiquesService.getStatistiquesMutuelle(mutuelleId).subscribe({
      next: (data) => {
        this.statistiques.set(data);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Erreur lors du chargement des statistiques');
        this.isLoading.set(false);
      }
    });
  }

  // MÃ©thodes pour searchable select mutuelle
  selectMutuelle(mutuelle: any) {
    this.selectedMutuelleId.set(mutuelle.id);
    this.searchMutuelle.set('');
    this.showMutuelleDropdown.set(false);
    this.loadStatistiques();
  }

  toggleMutuelleDropdown() {
    this.showMutuelleDropdown.set(!this.showMutuelleDropdown());
    if (this.showMutuelleDropdown()) {
      this.searchMutuelle.set('');
    }
  }

  getSelectedMutuelle(): string {
    if (!this.selectedMutuelleId()) return '';
    const mutuelle = this.mutuelles().find(m => m.id === this.selectedMutuelleId());
    return mutuelle?.nom || '';
  }

  // MÃ©thode utilitaire pour formater les montants
  formatMontant(montant: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(montant);
  }

  // MÃ©thode pour formater les pourcentages
  calculerPourcentage(valeur: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((valeur / total) * 100);
  }
}

