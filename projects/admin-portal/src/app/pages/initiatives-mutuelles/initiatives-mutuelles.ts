import { Component, OnInit, inject, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { InitiativeMutuelleService } from '../../services/initiative-mutuelle.service';
import { Mutuelle, Region } from '../../models/mutuelle.models';

@Component({
  selector: 'app-initiatives-mutuelles',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './initiatives-mutuelles.html'
})
export class InitiativesMutuelles implements OnInit {
  private initiativeMutuelleService = inject(InitiativeMutuelleService);
  private cdr = inject(ChangeDetectorRef);

  // Data
  initiativesMutuelles: Mutuelle[] = [];
  filteredInitiativesMutuelles: Mutuelle[] = [];
  
  loading = false;
  error = '';
  
  // Filtres
  filterType = ''; // "" = tous, "MUTUELLE", "UNION", "FEDERATION"
  filterNom = '';
  
  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;
  
  // Statistiques
  totalMutuellesInitiative = 0;
  mutuellesInitiativeActives = 0;
  mutuellesInitiativeInactives = 0;
  
  totalUnionsNonAgrees = 0;
  totalFederationsNonAgrees = 0;
  
  // Stockage des filtres persistants pour la pagination
  private lastFilters: any = {};

  ngOnInit() {
    this.loadInitiativesMutuelles();
  }

  loadInitiativesMutuelles() {
    this.loading = true;
    this.error = '';

    // Construire les filtres: si c'est la premiÃ¨re page (0), gÃ©nÃ©rer les filtres;
    // sinon, rÃ©utiliser les filtres stocker de la recherche prÃ©cÃ©dente
    let filters: any = {};
    if (this.currentPage === 0) {
      // PremiÃ¨re page: gÃ©nÃ©rer les filtres depuis les champs
      if (this.filterType) filters.type = this.filterType;
      if (this.filterNom) filters.nom = this.filterNom;
      this.lastFilters = { ...filters }; // Stocker pour la pagination
    } else {
      // Pagination: rÃ©utiliser les filtres de la derniÃ¨re recherche
      filters = { ...this.lastFilters };
    }
    
    filters.page = this.currentPage;
    filters.size = this.pageSize;


    this.initiativeMutuelleService.getInitiativesMutuelles(filters).subscribe({
      next: (response: any) => {
        
        // Structure: { content: { content: [...], page: {...} }, stats: {...} }
        const data = response.content;
        const page = data.page;
        const stats = response.stats;
        
        console.log('ðŸ” AVANT:', { 
          initiativesMutuelles: this.initiativesMutuelles.length,
          filteredInitiativesMutuelles: this.filteredInitiativesMutuelles.length
        });
        
        this.initiativesMutuelles = data.content || [];
        console.log('ðŸ” APRÃˆS assignation:', {
          initiativesMutuelles: this.initiativesMutuelles.length,
          apiItems: data.content?.length
        });
        
        this.totalElements = page.totalElements || 0;
        this.totalPages = page.totalPages || 0;
        
        
        // Utiliser les stats de l'API
        if (stats) {
          this.totalMutuellesInitiative = stats.mutuelles || 0;
          this.totalUnionsNonAgrees = stats.unions || 0;
          this.totalFederationsNonAgrees = stats.federations || 0;
          
          // mutuellesInitiativeActives: calculer localement
          this.mutuellesInitiativeActives = this.initiativesMutuelles.filter(m => this.getItemType(m) === 'MUTUELLE' && m.statut === 'ACTIVE').length;
          this.mutuellesInitiativeInactives = this.totalMutuellesInitiative - this.mutuellesInitiativeActives;
        }
        
        this.filterInitiativesMutuelles();
        
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement des initiatives mutuelles';
        this.loading = false;
        this.initiativesMutuelles = [];
        this.filteredInitiativesMutuelles = [];
        this.cdr.detectChanges();
      }
    });
  }

  filterInitiativesMutuelles() {
    this.filteredInitiativesMutuelles = this.initiativesMutuelles;
  }

  search() {
    this.currentPage = 0;
    this.loadInitiativesMutuelles();
  }

  resetFilters() {
    this.filterType = '';
    this.filterNom = '';
    this.currentPage = 0;
    this.loadInitiativesMutuelles();
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadInitiativesMutuelles();
    }
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadInitiativesMutuelles();
    }
  }

  getTypeBadgeClass(item: Mutuelle): string {
    const type = this.getItemType(item);
    const typeMap: any = {
      'MUTUELLE': 'bg-blue-100 text-blue-800',
      'UNION': 'bg-purple-100 text-purple-800',
      'FEDERATION': 'bg-orange-100 text-orange-800'
    };
    return typeMap[type] || 'bg-slate-100 text-slate-800';
  }

  getTypeLabel(item: Mutuelle): string {
    const type = this.getItemType(item);
    const typeMap: any = {
      'MUTUELLE': 'Initiative Mutualiste',
      'UNION': 'Union Non AgrÃ©Ã©e',
      'FEDERATION': 'FÃ©dÃ©ration'
    };
    return typeMap[type] || type;
  }

  getItemCategorie(item: Mutuelle): string {
    return (item as any).categorie || '-';
  }

  getItemType(item: Mutuelle): string {
    return (item as any).type || 'MUTUELLE';
  }
}

