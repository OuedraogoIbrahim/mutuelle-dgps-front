import { Component, OnInit, inject, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { MutuelleService } from '../../services/mutuelle.service';
import { Mutuelle, Region, Province, Commune, Union } from '../../models/mutuelle.models';
import { StructureAccompagnement } from '../../models/structure-accompagnement.models';
import { StructureAccompagnementService } from '../../services/structure-accompagnement.service';

@Component({
  selector: 'app-mutuelles',
  standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './mutuelles.html'
})
export class MutuellesComponent implements OnInit {
  private mutuelleService = inject(MutuelleService);
  private structureAccompagnementService = inject(StructureAccompagnementService);
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);

  mutuelles: Mutuelle[] = [];
  filteredMutuelles: Mutuelle[] = [];
  regions: Region[] = [];
  provinces: Province[] = [];
  communes: Commune[] = [];
  unions: Union[] = [];
  structures: StructureAccompagnement[] = [];
  
  loading = false;
  error = '';
  searchTerm = '';
  typeFilter: string = '';
  statutFilter: string = '';
  agreementFilter: string = '';
  
  // âœ… Nouveaux filtres pour code, nom, type
  filterCode = '';
  filterNom = '';
  filterType = '';
  
  // Filtres pour la recherche
  filterRegionId = '';
  filterUnionId = '';
  filterEstAgree = '';
  filterStructureId = '';
  
  // Signals pour searchable selects
  searchRegion = signal('');
  searchUnion = signal('');
  searchStructure = signal('');
  showRegionDropdown = signal(false);
  showUnionDropdown = signal(false);
  showStructureDropdown = signal(false);
  
  unionFilter: string = '';
  regionFilter: string = '';
  structureFilter: string = '';
  
  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;
  
  // Statistiques
  communautairesCount = 0;
  communautairesAgreees = 0;
  communautairesNonAgreees = 0;
  
  professionnellesCount = 0;
  professionnellesAgreees = 0;
  professionnellesNonAgreees = 0;
  
  autresCount = 0;
  
  showToggleModal = false;
  mutuelleToToggle: Mutuelle | null = null;

  // Computed pour les listes filtrÃ©es
  filteredRegions = computed(() => {
    const search = this.searchRegion().toLowerCase();
    if (!search) return this.regions;
    return this.regions.filter(r => r.nom.toLowerCase().includes(search));
  });

  filteredUnions = computed(() => {
    const search = this.searchUnion().toLowerCase();
    if (!search) return this.unions;
    return this.unions.filter(u => u.intitule?.toLowerCase().includes(search));
  });

  filteredStructures = computed(() => {
    const search = this.searchStructure().toLowerCase();
    if (!search) return this.structures;
    return this.structures.filter(s => s.raisonSociale.toLowerCase().includes(search));
  });

  ngOnInit() {
    this.loadMutuelles();
    this.loadUnions();
    this.loadRegions();
    this.loadStructures();
  }

  loadMutuelles() {
    this.loading = true;
    this.error = '';


    const filters: any = {};
    if (this.filterRegionId) filters.regionId = this.filterRegionId;
    if (this.filterUnionId) filters.unionId = this.filterUnionId;
    // Convertir la chaÃ®ne "true"/"false" en boolÃ©en
    if (this.filterEstAgree) {
      filters.estAgree = this.filterEstAgree === 'true' ? true : (this.filterEstAgree === 'false' ? false : this.filterEstAgree);
    }
    if (this.filterStructureId) filters.structureId = this.filterStructureId;
    if (this.filterCode) filters.code = this.filterCode;
    if (this.filterNom) filters.nom = this.filterNom;
    if (this.filterType) filters.type = this.filterType;

    // Utiliser la pagination avec 10 Ã©lÃ©ments par page
    this.mutuelleService.getMutuelles(this.currentPage, this.pageSize, filters).subscribe({
      next: (response) => {
        console.log('ðŸ“Š Structure de la rÃ©ponse:', {
          hasContent: !!response.content,
          hasPage: !!response.page,
          hasStats: !!(response as any).stats,
          contentLength: response.content?.length,
          responseKeys: Object.keys(response)
        });
        this.mutuelles = response.content || [];
        this.totalElements = response.page?.totalElements || 0;
        this.totalPages = response.page?.totalPages || 0;
        
        // Mettre Ã  jour les stats si disponibles
        const stats = (response as any).stats;
        if (stats) {
          this.communautairesCount = stats.communautaire?.total || 0;
          this.communautairesAgreees = stats.communautaire?.agreees || 0;
          this.communautairesNonAgreees = stats.communautaire?.nonAgreees || 0;
          
          this.professionnellesCount = stats.professionnelle?.total || 0;
          this.professionnellesAgreees = stats.professionnelle?.agreees || 0;
          this.professionnellesNonAgreees = stats.professionnelle?.nonAgreees || 0;
        } else {
          this.updateCounts();
        }
        
        this.filterMutuelles();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        
        let errorMessage = 'Erreur lors du chargement des mutuelles.';
        
        if (err.status === 0) {
          errorMessage = 'âš ï¸ Impossible de se connecter au backend. VÃ©rifiez que le serveur est dÃ©marrÃ©.';
        } else if (err.status === 404) {
          errorMessage = 'âŒ Endpoint non trouvÃ©. VÃ©rifiez que /api/v1/mutuelles existe.';
        } else if (err.status === 500) {
          errorMessage = 'âŒ Erreur serveur. Consultez les logs du backend.';
        } else if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.message) {
          errorMessage = err.message;
        }
        
        this.error = errorMessage;
        this.loading = false;
        this.mutuelles = [];
        this.filteredMutuelles = [];
        this.cdr.detectChanges();
      }
    });
  }

  loadReferenceData() {
    // Ne plus charger les donnÃ©es rÃ©fÃ©rentielles sur la page de liste
    // Elles sont chargÃ©es uniquement dans le formulaire
  }

  loadRegions() {
    this.mutuelleService.getAllRegions().subscribe({
      next: (data: Region[]) => {
        this.regions = data || [];
      },
      error: (err: any) => {
      }
    });
  }

  loadProvinces() {
    this.mutuelleService.getAllProvinces().subscribe({
      next: (data: Province[]) => {
        this.provinces = data || [];
      },
      error: (err: any) => {
      }
    });
  }

  loadCommunes() {
    this.mutuelleService.getAllCommunes().subscribe({
      next: (data: Commune[]) => {
        this.communes = data || [];
      },
      error: (err: any) => {
      }
    });
  }

  loadUnions() {
    this.mutuelleService.getAllUnions().subscribe({
      next: (data: Union[]) => {
        this.unions = data || [];
      },
      error: (err: any) => {
      }
    });
  }

  loadStructures() {
    this.structureAccompagnementService.getAllStructures().subscribe({
      next: (data: StructureAccompagnement[]) => {
        this.structures = data || [];
      },
      error: (err: any) => {
      }
    });
  }

  updateCounts() {
    this.communautairesCount = this.mutuelles.filter(m => m.type === 'COMMUNAUTAIRE').length;
    this.professionnellesCount = this.mutuelles.filter(m => m.type === 'PROFESSIONNELLE').length;
    this.autresCount = this.mutuelles.filter(m => m.type === 'INITIATIVE_MUTUALISTE').length;
  }

  filterMutuelles() {
    let filtered = [...this.mutuelles];
    
    // Filtre par type (existant)
    if (this.typeFilter) {
      filtered = filtered.filter(m => m.type === this.typeFilter);
    }
    
    // Filtre par statut
    if (this.statutFilter) {
      filtered = filtered.filter(m => m.statut === this.statutFilter);
    }
    
    // Filtre par agrÃ©ment
    if (this.agreementFilter === 'agreee') {
      filtered = filtered.filter(m => m.estAgreee === true);
    } else if (this.agreementFilter === 'non_agreee') {
      filtered = filtered.filter(m => m.estAgreee === false);
    }
    
    // Filtre par union
    if (this.unionFilter) {
      filtered = filtered.filter(m => m.union?.id === this.unionFilter);
    }
    
    // Filtre par rÃ©gion
    if (this.regionFilter) {
      filtered = filtered.filter(m => m.region?.id === this.regionFilter);
    }
    
    // Filtre par structure d'accompagnement
    if (this.structureFilter) {
      filtered = filtered.filter(m => m.structureAccompagnement?.id === this.structureFilter);
    }
    
    // Filtre par recherche textuelle
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(m => 
        m.nom.toLowerCase().includes(term) ||
        m.code.toLowerCase().includes(term) ||
        (m.abbreviation && m.abbreviation.toLowerCase().includes(term))
      );
    }
    
    this.filteredMutuelles = filtered;
  }

  openToggleModal(mutuelle: Mutuelle) {
    this.mutuelleToToggle = mutuelle;
    this.showToggleModal = true;
  }

  closeToggleModal() {
    this.showToggleModal = false;
    this.mutuelleToToggle = null;
  }

  confirmToggleStatut() {
    if (!this.mutuelleToToggle) return;
    
    this.mutuelleService.toggleStatut(this.mutuelleToToggle.id).subscribe({
      next: (updated) => {
        this.closeToggleModal();
        const newStatut = updated.statut === 'ACTIVE' ? 'activÃ©e' : 'dÃ©sactivÃ©e';
        this.notificationService.success(`Mutuelle ${newStatut} avec succÃ¨s`);
        this.loadMutuelles();
      },
      error: (err: any) => {
        this.closeToggleModal();
        this.notificationService.error('Erreur lors du changement de statut');
      }
    });
  }

  getTypeLabel(type: string): string {
    switch (type) {
      case 'COMMUNAUTAIRE':
        return 'Communautaire';
      case 'PROFESSIONNELLE':
        return 'Professionnelle';
      case 'AUTRE':
        return 'Autre';
      default:
        return type;
    }
  }

  getTypeBadgeClass(type: string): string {
    switch (type) {
      case 'COMMUNAUTAIRE':
        return 'bg-green-100 text-green-800';
      case 'PROFESSIONNELLE':
        return 'bg-blue-100 text-blue-800';
      case 'AUTRE':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadMutuelles();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadMutuelles();
    }
  }

  search() {
    this.currentPage = 0;
    this.loadMutuelles();
  }
  resetFilters() {
    // Clear new filters
    this.filterCode = '';
    this.filterNom = '';
    this.filterType = '';
    
    // Clear existing filters
    this.filterRegionId = '';
    this.filterUnionId = '';
    this.filterEstAgree = '';
    this.filterStructureId = '';
    
    // Clear search signals
    this.searchRegion.set('');
    this.searchUnion.set('');
    this.searchStructure.set('');
    
    // Hide dropdowns
    this.showRegionDropdown.set(false);
    this.showUnionDropdown.set(false);
    this.showStructureDropdown.set(false);
    
    // Reset pagination and reload
    this.currentPage = 0;
    this.loadMutuelles();
  }
  // M\u00e9thodes pour les searchable selects - Region
  selectRegion(region: Region) {
    this.filterRegionId = region.id;
    this.searchRegion.set(region.nom);
    this.showRegionDropdown.set(false);
  }

  toggleRegionDropdown() {
    this.showRegionDropdown.set(!this.showRegionDropdown());
  }

  clearRegion() {
    this.filterRegionId = '';
    this.searchRegion.set('');
    this.showRegionDropdown.set(false);
  }

  getSelectedRegion(): string {
    if (!this.filterRegionId) return '';
    const region = this.regions.find(r => r.id === this.filterRegionId);
    return region?.nom || '';
  }

  // M\u00e9thodes pour les searchable selects - Union
  selectUnion(union: Union) {
    this.filterUnionId = union.id;
    this.searchUnion.set(union.intitule || '');
    this.showUnionDropdown.set(false);
  }

  toggleUnionDropdown() {
    this.showUnionDropdown.set(!this.showUnionDropdown());
  }

  clearUnion() {
    this.filterUnionId = '';
    this.searchUnion.set('');
    this.showUnionDropdown.set(false);
  }

  getSelectedUnion(): string {
    if (!this.filterUnionId) return '';
    const union = this.unions.find(u => u.id === this.filterUnionId);
    return union?.intitule || '';
  }

  // M\u00e9thodes pour les searchable selects - Structure
  selectStructure(structure: StructureAccompagnement) {
    this.filterStructureId = structure.id;
    this.searchStructure.set(structure.raisonSociale);
    this.showStructureDropdown.set(false);
  }

  toggleStructureDropdown() {
    this.showStructureDropdown.set(!this.showStructureDropdown());
  }

  clearStructure() {
    this.filterStructureId = '';
    this.searchStructure.set('');
    this.showStructureDropdown.set(false);
  }

  getSelectedStructure(): string {
    if (!this.filterStructureId) return '';
    const structure = this.structures.find(s => s.id === this.filterStructureId);
    return structure?.raisonSociale || '';
  }
}

