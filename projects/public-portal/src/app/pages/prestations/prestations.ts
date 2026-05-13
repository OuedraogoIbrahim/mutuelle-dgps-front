import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrestationService, TypeSoinService } from '@mutuelle/core';
import { Prestation, TypeSoin } from '@mutuelle/core';
import * as lucide from 'lucide';

@Component({
  selector: 'app-prestations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prestations.html'
})
export class PrestationsComponent implements OnInit, AfterViewInit {
  prestations: Prestation[] = [];
  filteredPrestations: Prestation[] = [];
  typesSoin: TypeSoin[] = [];

  // Filtres
  searchTerm: string = '';
  selectedTypeSoin: string = '';
  selectedCategorie: string = '';
  prixMin: number | null = null;
  prixMax: number | null = null;
  showActiveOnly: boolean = true;

  // CatÃ©gories disponibles
  categories: string[] = [
    'CONSULTATION',
    'HOSPITALISATION',
    'LABORATOIRE',
    'IMAGERIE',
    'PHARMACIE',
    'CHIRURGIE',
    'MATERNITE',
    'URGENCE',
    'AUTRE'
  ];

  // Statistiques
  totalPrestations: number = 0;
  prixMoyen: number = 0;
  prixMinimum: number = 0;
  prixMaximum: number = 0;

  // Affichage
  viewMode: 'grid' | 'table' = 'grid';
  groupByCategorie: boolean = false;
  groupedPrestations: Map<string, Prestation[]> = new Map();

  constructor(
    private prestationService: PrestationService,
    private typeSoinService: TypeSoinService
  ) {}

  ngOnInit() {
    this.loadTypesSoin();
    this.loadPrestations();
  }

  ngAfterViewInit() {
    lucide.createIcons();
  }

  loadTypesSoin() {
    this.typeSoinService.getAll().subscribe({
      next: (data) => {
        this.typesSoin = data.sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
      },
      error: (error) => {
      }
    });
  }

  loadPrestations() {
    this.prestationService.getAll().subscribe({
      next: (data) => {
        this.prestations = data;
        this.applyFilters();
        this.calculateStats();
      },
      error: (error) => {
      }
    });
  }

  applyFilters() {
    this.filteredPrestations = this.prestations.filter(prestation => {
      // Filtre actif
      if (this.showActiveOnly && !prestation.actif) {
        return false;
      }

      // Filtre recherche (libellÃ©, code)
      if (this.searchTerm) {
        const term = this.searchTerm.toLowerCase();
        const matchLibelle = prestation.libelle?.toLowerCase().includes(term);
        const matchCode = prestation.code?.toLowerCase().includes(term);
        if (!matchLibelle && !matchCode) {
          return false;
        }
      }

      // Filtre type de soin
      if (this.selectedTypeSoin && prestation.typeSoin?.id !== this.selectedTypeSoin) {
        return false;
      }

      // Filtre catÃ©gorie
      if (this.selectedCategorie && prestation.categoriePrestation !== this.selectedCategorie) {
        return false;
      }

      // Filtre prix minimum
      if (this.prixMin !== null && (prestation.prixReference || 0) < this.prixMin) {
        return false;
      }

      // Filtre prix maximum
      if (this.prixMax !== null && (prestation.prixReference || 0) > this.prixMax) {
        return false;
      }

      return true;
    });

    if (this.groupByCategorie) {
      this.groupPrestationsByCategorie();
    }

    this.calculateStats();
  }

  groupPrestationsByCategorie() {
    this.groupedPrestations.clear();
    
    this.filteredPrestations.forEach(prestation => {
      const categorie = prestation.categoriePrestation || 'AUTRE';
      if (!this.groupedPrestations.has(categorie)) {
        this.groupedPrestations.set(categorie, []);
      }
      this.groupedPrestations.get(categorie)?.push(prestation);
    });

    // Trier les catÃ©gories
    this.groupedPrestations = new Map([...this.groupedPrestations.entries()].sort());
  }

  calculateStats() {
    this.totalPrestations = this.filteredPrestations.length;
    
    if (this.totalPrestations > 0) {
      const prix = this.filteredPrestations.map(p => p.prixReference || 0);
      this.prixMoyen = prix.reduce((a, b) => a + b, 0) / this.totalPrestations;
      this.prixMinimum = Math.min(...prix);
      this.prixMaximum = Math.max(...prix);
    } else {
      this.prixMoyen = 0;
      this.prixMinimum = 0;
      this.prixMaximum = 0;
    }
  }

  resetFilters() {
    this.searchTerm = '';
    this.selectedTypeSoin = '';
    this.selectedCategorie = '';
    this.prixMin = null;
    this.prixMax = null;
    this.showActiveOnly = true;
    this.applyFilters();
  }

  toggleViewMode() {
    this.viewMode = this.viewMode === 'grid' ? 'table' : 'grid';
  }

  toggleGroupByCategorie() {
    this.groupByCategorie = !this.groupByCategorie;
    if (this.groupByCategorie) {
      this.groupPrestationsByCategorie();
    }
    setTimeout(() => lucide.createIcons(), 0);
  }

  getCategorieLabel(categorie: string): string {
    const labels: { [key: string]: string } = {
      'CONSULTATION': 'Consultation',
      'HOSPITALISATION': 'Hospitalisation',
      'LABORATOIRE': 'Analyses de laboratoire',
      'IMAGERIE': 'Imagerie mÃ©dicale',
      'PHARMACIE': 'Pharmacie',
      'CHIRURGIE': 'Chirurgie',
      'MATERNITE': 'MaternitÃ©',
      'URGENCE': 'Urgences',
      'AUTRE': 'Autres prestations'
    };
    return labels[categorie] || categorie;
  }

  getCategorieColor(categorie: string): string {
    const colors: { [key: string]: string } = {
      'CONSULTATION': 'bg-blue-100 text-blue-800',
      'HOSPITALISATION': 'bg-purple-100 text-purple-800',
      'LABORATOIRE': 'bg-green-100 text-green-800',
      'IMAGERIE': 'bg-cyan-100 text-cyan-800',
      'PHARMACIE': 'bg-orange-100 text-orange-800',
      'CHIRURGIE': 'bg-red-100 text-red-800',
      'MATERNITE': 'bg-pink-100 text-pink-800',
      'URGENCE': 'bg-yellow-100 text-yellow-800',
      'AUTRE': 'bg-slate-100 text-slate-800'
    };
    return colors[categorie] || 'bg-slate-100 text-slate-800';
  }

  getCategorieIcon(categorie: string): string {
    const icons: { [key: string]: string } = {
      'CONSULTATION': 'stethoscope',
      'HOSPITALISATION': 'bed',
      'LABORATOIRE': 'flask-conical',
      'IMAGERIE': 'scan',
      'PHARMACIE': 'pill',
      'CHIRURGIE': 'scissors',
      'MATERNITE': 'baby',
      'URGENCE': 'ambulance',
      'AUTRE': 'plus'
    };
    return icons[categorie] || 'file-text';
  }

  formatPrice(price: number | undefined): string {
    if (price === undefined || price === null) {
      return 'N/A';
    }
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }

  get categorieKeys(): string[] {
    return Array.from(this.groupedPrestations.keys());
  }
}

