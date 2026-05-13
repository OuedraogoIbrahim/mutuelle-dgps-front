import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CentreSanteService, TypeCentreSanteService } from '@mutuelle/core';
import { CentreSante, TypeCentreSante } from '@mutuelle/core';
import * as lucide from 'lucide';

@Component({
  selector: 'app-centres-sante',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './centres-sante.html'
})
export class CentresSanteComponent implements OnInit, AfterViewInit {
  centresSante: CentreSante[] = [];
  filteredCentres: CentreSante[] = [];
  typesCentre: TypeCentreSante[] = [];

  // Filtres
  searchTerm: string = '';
  selectedRegion: string = '';
  selectedProvince: string = '';
  selectedCommune: string = '';
  selectedType: string = '';
  selectedNiveauPyramide: string = '';
  showActiveOnly: boolean = true;

  // Listes pour les filtres
  regions: string[] = [
    'Boucle du Mouhoun',
    'Cascades',
    'Centre',
    'Centre-Est',
    'Centre-Nord',
    'Centre-Ouest',
    'Centre-Sud',
    'Est',
    'Hauts-Bassins',
    'Nord',
    'Plateau-Central',
    'Sahel',
    'Sud-Ouest'
  ];
  provinces: string[] = [];
  communes: string[] = [];

  // Statistiques
  totalCentres: number = 0;
  centresPrimaires: number = 0;
  centresSecondaires: number = 0;
  centresTertiaires: number = 0;

  constructor(
    private centreSanteService: CentreSanteService,
    private typeCentreSanteService: TypeCentreSanteService
  ) {}

  ngOnInit() {
    this.loadTypesCentre();
    this.loadCentresSante();
  }

  ngAfterViewInit() {
    lucide.createIcons();
  }

  loadTypesCentre() {
    this.typeCentreSanteService.getAll().subscribe({
      next: (data) => {
        this.typesCentre = data;
      },
      error: (error) => {
      }
    });
  }

  loadCentresSante() {
    this.centreSanteService.getAll().subscribe({
      next: (data) => {
        this.centresSante = data;
        this.extractProvinces();
        this.extractCommunes();
        this.applyFilters();
        this.calculateStats();
      },
      error: (error) => {
      }
    });
  }

  extractProvinces() {
    const provincesSet = new Set<string>();
    this.centresSante.forEach(centre => {
      if (centre.province) {
        provincesSet.add(centre.province);
      }
    });
    this.provinces = Array.from(provincesSet).sort();
  }

  extractCommunes() {
    const communesSet = new Set<string>();
    this.centresSante.forEach(centre => {
      if (centre.commune) {
        communesSet.add(centre.commune);
      }
    });
    this.communes = Array.from(communesSet).sort();
  }

  applyFilters() {
    this.filteredCentres = this.centresSante.filter(centre => {
      // Filtre actif
      if (this.showActiveOnly && centre.statut !== 'ACTIF') {
        return false;
      }

      // Filtre recherche (nom, tÃ©lÃ©phone, email)
      if (this.searchTerm) {
        const term = this.searchTerm.toLowerCase();
        const matchNom = centre.nom?.toLowerCase().includes(term);
        const matchTelephone = centre.telephone?.toLowerCase().includes(term);
        const matchEmail = centre.email?.toLowerCase().includes(term);
        if (!matchNom && !matchTelephone && !matchEmail) {
          return false;
        }
      }

      // Filtre rÃ©gion
      if (this.selectedRegion && centre.region !== this.selectedRegion) {
        return false;
      }

      // Filtre province
      if (this.selectedProvince && centre.province !== this.selectedProvince) {
        return false;
      }

      // Filtre commune
      if (this.selectedCommune && centre.commune !== this.selectedCommune) {
        return false;
      }

      // Filtre type
      if (this.selectedType && centre.typeCentreSanteId !== this.selectedType) {
        return false;
      }

      // Filtre niveau pyramide (nÃ©cessite recherche du type)
      if (this.selectedNiveauPyramide) {
        const type = this.typesCentre.find(t => t.id === centre.typeCentreSanteId);
        if (!type || type.niveau !== this.selectedNiveauPyramide) {
          return false;
        }
      }

      return true;
    });

    this.calculateStats();
  }

  calculateStats() {
    this.totalCentres = this.filteredCentres.length;
    this.centresPrimaires = this.filteredCentres.filter(c => {
      const type = this.typesCentre.find(t => t.id === c.typeCentreSanteId);
      return type?.niveau === 'PRIMAIRE';
    }).length;
    this.centresSecondaires = this.filteredCentres.filter(c => {
      const type = this.typesCentre.find(t => t.id === c.typeCentreSanteId);
      return type?.niveau === 'SECONDAIRE';
    }).length;
    this.centresTertiaires = this.filteredCentres.filter(c => {
      const type = this.typesCentre.find(t => t.id === c.typeCentreSanteId);
      return type?.niveau === 'TERTIAIRE';
    }).length;
  }

  resetFilters() {
    this.searchTerm = '';
    this.selectedRegion = '';
    this.selectedProvince = '';
    this.selectedCommune = '';
    this.selectedType = '';
    this.selectedNiveauPyramide = '';
    this.showActiveOnly = true;
    this.applyFilters();
  }

  getNiveauLabel(niveau: string): string {
    const labels: { [key: string]: string } = {
      'PRIMAIRE': 'Primaire',
      'SECONDAIRE': 'Secondaire',
      'TERTIAIRE': 'Tertiaire'
    };
    return labels[niveau] || niveau;
  }

  getNiveauColor(niveau: string): string {
    const colors: { [key: string]: string } = {
      'PRIMAIRE': 'bg-green-100 text-green-800',
      'SECONDAIRE': 'bg-blue-100 text-blue-800',
      'TERTIAIRE': 'bg-purple-100 text-purple-800'
    };
    return colors[niveau] || 'bg-slate-100 text-slate-800';
  }

  getTypeCentre(centre: CentreSante): TypeCentreSante | undefined {
    return this.typesCentre.find(t => t.id === centre.typeCentreSanteId);
  }
}

