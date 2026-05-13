import { Component, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { 
  PublicMutuelleService,
  PublicMutuelleDTO,
  MutuelleFilters,
  PublicTypeMutuelle,
  ReferentielPublicService,
  ReferentielResponse,
  Region,
  Province,
  Commune,
  Union,
  Federation
} from '@mutuelle/core';

@Component({
  selector: 'app-mutuelles',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './mutuelles.html',
  styleUrl: './mutuelles.css',
})
export class Mutuelles implements OnInit {
  // Signals
  mutuelles = signal<PublicMutuelleDTO[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  totalMutuelles = signal(0);
  
  // Pagination (changÃ©e Ã  10 par page)
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);

  // Referentiels data
  regions = signal<Region[]>([]);
  provinces = signal<Province[]>([]);
  communes = signal<Commune[]>([]);
  unions = signal<Union[]>([]);
  federations = signal<Federation[]>([]);

  // Filters
  searchTerm = signal('');
  selectedType = signal<PublicTypeMutuelle | ''>('');
  selectedRegionId = signal('');
  selectedProvinceId = signal('');
  selectedCommuneId = signal('');
  selectedUnionId = signal('');
  selectedFederationId = signal('');
  agreeeOnly = signal(false);
  
  // UI State
  showFilters = signal(false);

  // Recherche dans les filtres
  regionSearch = signal('');
  provinceSearch = signal('');
  communeSearch = signal('');
  unionSearch = signal('');
  federationSearch = signal('');

  // Computed filtered lists
  filteredRegions = computed(() => {
    const search = this.regionSearch().toLowerCase();
    if (!search) return this.regions();
    return this.regions().filter(r => r.nom.toLowerCase().includes(search));
  });

  filteredProvinces = computed(() => {
    const search = this.provinceSearch().toLowerCase();
    let provinces = this.provinces();
    
    // Filtrer par rÃ©gion si une rÃ©gion est sÃ©lectionnÃ©e
    const regionId = this.selectedRegionId();
    if (regionId) {
      provinces = provinces.filter(p => p.region?.id === regionId);
    }
    
    // Filtrer par recherche
    if (search) {
      provinces = provinces.filter(p => p.nom.toLowerCase().includes(search));
    }
    
    return provinces;
  });

  filteredCommunes = computed(() => {
    const search = this.communeSearch().toLowerCase();
    let communes = this.communes();
    
    // Filtrer par province si une province est sÃ©lectionnÃ©e
    const provinceId = this.selectedProvinceId();
    if (provinceId) {
      communes = communes.filter(c => c.province?.id === provinceId);
    }
    
    // Filtrer par recherche
    if (search) {
      communes = communes.filter(c => c.nom.toLowerCase().includes(search));
    }
    
    return communes;
  });

  filteredUnions = computed(() => {
    const search = this.unionSearch().toLowerCase();
    if (!search) return this.unions();
    return this.unions().filter(u => (u.intitule || u.nom).toLowerCase().includes(search));
  });

  filteredFederations = computed(() => {
    const search = this.federationSearch().toLowerCase();
    if (!search) return this.federations();
    return this.federations().filter(f => f.nom.toLowerCase().includes(search));
  });

  // Computed
  pages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pagesSet = new Set<number>();
    
    // Always show first page
    pagesSet.add(0);
    
    // Show current page
    pagesSet.add(current);
    
    // Show pages around current (current - 1, current + 1)
    if (current > 0) pagesSet.add(current - 1);
    if (current < total - 1) pagesSet.add(current + 1);
    
    // Always show last page
    if (total > 1) pagesSet.add(total - 1);
    
    // Convertir en array et trier
    return Array.from(pagesSet).sort((a, b) => a - b);
  });

  constructor(
    private publicMutuelleService: PublicMutuelleService,
    private referentielService: ReferentielPublicService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Effet pour rÃ©initialiser la province quand la rÃ©gion change
    effect(() => {
      const regionId = this.selectedRegionId();
      const provinceId = this.selectedProvinceId();
      
      // Si une province est sÃ©lectionnÃ©e mais qu'elle n'appartient pas Ã  la rÃ©gion sÃ©lectionnÃ©e
      if (regionId && provinceId) {
        const province = this.provinces().find(p => p.id === provinceId);
        if (province && province.region?.id !== regionId) {
          this.selectedProvinceId.set('');
        }
      }
    });
    
    // Effet pour rÃ©initialiser la commune quand la province change
    effect(() => {
      const provinceId = this.selectedProvinceId();
      const communeId = this.selectedCommuneId();
      
      // Si une commune est sÃ©lectionnÃ©e mais qu'elle n'appartient pas Ã  la province sÃ©lectionnÃ©e
      if (provinceId && communeId) {
        const commune = this.communes().find(c => c.id === communeId);
        if (commune && commune.province?.id !== provinceId) {
          this.selectedCommuneId.set('');
        }
      }
    });
  }

  ngOnInit() {
    // Charger les rÃ©fÃ©rentiels d'abord
    this.loadReferentiels();
    
    // Initialiser les filtres depuis les query params
    this.route.queryParams.subscribe(params => {
      if (params['search']) this.searchTerm.set(params['search']);
      if (params['type']) this.selectedType.set(params['type'] as PublicTypeMutuelle);
      if (params['regionId']) this.selectedRegionId.set(params['regionId']);
      if (params['provinceId']) this.selectedProvinceId.set(params['provinceId']);
      if (params['communeId']) this.selectedCommuneId.set(params['communeId']);
      if (params['unionId']) this.selectedUnionId.set(params['unionId']);
      if (params['federationId']) this.selectedFederationId.set(params['federationId']);
      if (params['agreee']) this.agreeeOnly.set(params['agreee'] === 'true');
      if (params['page']) this.currentPage.set(parseInt(params['page']));
      
      this.loadMutuelles();
    });
  }

  loadReferentiels() {
    // Charger les rÃ©gions
    this.referentielService.getAllRegions().subscribe({
      next: (response: ReferentielResponse<Region>) => this.regions.set(response.data),
      error: (err: Error) => console.error('Erreur chargement rÃ©gions:', err)
    });

    // Charger les provinces
    this.referentielService.getAllProvinces().subscribe({
      next: (response: ReferentielResponse<Province>) => this.provinces.set(response.data),
      error: (err: Error) => console.error('Erreur chargement provinces:', err)
    });

    // Charger les communes
    this.referentielService.getAllCommunes().subscribe({
      next: (response: ReferentielResponse<Commune>) => this.communes.set(response.data),
      error: (err: Error) => console.error('Erreur chargement communes:', err)
    });

    // Charger les unions
    this.referentielService.getAllUnions().subscribe({
      next: (response: ReferentielResponse<Union>) => this.unions.set(response.data),
      error: (err: Error) => console.error('Erreur chargement unions:', err)
    });

    // Charger les fÃ©dÃ©rations
    this.referentielService.getAllFederations().subscribe({
      next: (response: ReferentielResponse<Federation>) => this.federations.set(response.data),
      error: (err: Error) => console.error('Erreur chargement fÃ©dÃ©rations:', err)
    });
  }

  loadMutuelles() {
    this.loading.set(true);
    this.error.set(null);

    const filters: MutuelleFilters = {
      page: this.currentPage(),
      size: this.pageSize(),
    };

    if (this.searchTerm()) {
      filters.nom = this.searchTerm();
    }

    if (this.selectedType()) {
      filters.type = this.selectedType() as PublicTypeMutuelle;
    }

    if (this.selectedRegionId()) {
      filters.regionId = this.selectedRegionId();
    }

    if (this.selectedProvinceId()) {
      filters.provinceId = this.selectedProvinceId();
    }

    if (this.selectedCommuneId()) {
      filters.communeId = this.selectedCommuneId();
    }

    if (this.selectedUnionId()) {
      filters.unionId = this.selectedUnionId();
    }

    if (this.selectedFederationId()) {
      filters.federationId = this.selectedFederationId();
    }

    if (this.agreeeOnly()) {
      filters.agreee = true;
    }

    this.publicMutuelleService.getMutuelles(filters).subscribe({
      next: (data) => {
        
        this.mutuelles.set(data.content);
        this.totalPages.set(data.page.totalPages);
        this.totalMutuelles.set(data.page.totalElements);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors du chargement des mutuelles');
        this.loading.set(false);
      }
    });
  }

  onSearch() {
    this.currentPage.set(0); // Reset to first page
    
    // Construire les query params
    const queryParams: any = {};
    if (this.searchTerm()) queryParams.search = this.searchTerm();
    if (this.selectedType()) queryParams.type = this.selectedType();
    if (this.selectedRegionId()) queryParams.regionId = this.selectedRegionId();
    if (this.selectedProvinceId()) queryParams.provinceId = this.selectedProvinceId();
    if (this.selectedCommuneId()) queryParams.communeId = this.selectedCommuneId();
    if (this.selectedUnionId()) queryParams.unionId = this.selectedUnionId();
    if (this.selectedFederationId()) queryParams.federationId = this.selectedFederationId();
    if (this.agreeeOnly()) queryParams.agreee = 'true';
    queryParams.page = 0;
    
    // Mettre Ã  jour l'URL avec les query params
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  resetFilters() {
    this.searchTerm.set('');
    this.selectedType.set('');
    this.selectedRegionId.set('');
    this.selectedProvinceId.set('');
    this.selectedCommuneId.set('');
    this.selectedUnionId.set('');
    this.selectedFederationId.set('');
    this.agreeeOnly.set(false);
    this.currentPage.set(0);
    
    // RÃ©initialiser les recherches dans les filtres
    this.regionSearch.set('');
    this.provinceSearch.set('');
    this.communeSearch.set('');
    this.unionSearch.set('');
    this.federationSearch.set('');
    
    // Nettoyer les query params
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
    });
  }

  toggleFilters() {
    this.showFilters.set(!this.showFilters());
  }

  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      
      // Mettre Ã  jour le query param de page
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { page },
        queryParamsHandling: 'merge'
      });
      
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages() - 1) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  previousPage() {
    if (this.currentPage() > 0) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  getTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'COMMUNAUTAIRE': 'Communautaire',
      'PROFESSIONNELLE': 'Professionnelle',
      'ENTREPRISE': 'Entreprise'
    };
    return labels[type] || type;
  }

  getTypeColor(type: string): string {
    const colors: { [key: string]: string } = {
      'COMMUNAUTAIRE': 'bg-green-100 text-green-700',
      'PROFESSIONNELLE': 'bg-blue-100 text-blue-700',
      'ENTREPRISE': 'bg-purple-100 text-purple-700'
    };
    return colors[type] || 'bg-slate-100 text-slate-700';
  }

  formatCotisation(amount: number): string {
    return new Intl.NumberFormat('fr-FR').format(amount);
  }
}

