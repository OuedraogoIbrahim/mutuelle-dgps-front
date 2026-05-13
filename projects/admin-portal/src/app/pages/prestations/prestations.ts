import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PrestationService, TypeSoinService } from '../../../../../core/src/public-api';
import { Prestation, TypeSoin } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
  selector: 'app-prestations',
  templateUrl: './prestations.html',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink]
})
export class PrestationsComponent implements OnInit {
  prestations: Prestation[] = [];
  typesSoins: TypeSoin[] = [];
  loading = false;
  error = '';

  showDeleteModal = false;
  currentItem: Prestation | null = null;

  selectedCategorie: string = 'ALL';
  selectedType: string = 'ALL';

  private prestationService = inject(PrestationService);
  private typeSoinService = inject(TypeSoinService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  ngOnInit() {
    this.loadTypesSoins();
    this.loadPrestations();
  }

  loadTypesSoins() {
    this.typeSoinService.getAll().subscribe({
      next: (data: TypeSoin[]) => {
        this.typesSoins = data || [];
      },
      error: (err: any) => {
      }
    });
  }

  loadPrestations() {
    this.loading = true;
    this.error = '';

    this.prestationService.getAll().subscribe({
      next: (data: Prestation[]) => {
        this.prestations = data || [];
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement des prestations';
        this.loading = false;
        this.prestations = [];
      }
    });
  }

  get filteredPrestations(): Prestation[] {
    return this.prestations.filter(p => {
      const matchCategorie = this.selectedCategorie === 'ALL' || p.categoriePrestation === this.selectedCategorie;
      const matchType = this.selectedType === 'ALL' || p.typeSoinId === this.selectedType;
      return matchCategorie && matchType;
    });
  }

  toggleActif(prestation: Prestation) {
    this.prestationService.toggleActif(prestation.id, !prestation.actif).subscribe({
      next: () => {
        this.loadPrestations();
        this.notificationService.success(
          prestation.actif ? 'Prestation dÃ©sactivÃ©e' : 'Prestation activÃ©e'
        );
      },
      error: (err: any) => {
        this.notificationService.error('Erreur lors de la modification du statut');
      }
    });
  }

  openDeleteModal(item: Prestation) {
    this.currentItem = item;
    this.showDeleteModal = true;
  }

  closeModals() {
    this.showDeleteModal = false;
    this.currentItem = null;
  }

  confirmDelete() {
    if (!this.currentItem) return;

    this.prestationService.delete(this.currentItem.id).subscribe({
      next: () => {
        this.loadPrestations();
        this.closeModals();
        this.notificationService.success('Prestation supprimÃ©e avec succÃ¨s');
      },
      error: (err: any) => {
        this.notificationService.error('Erreur lors de la suppression');
      }
    });
  }

  getTypeSoinNom(typeSoinId: string): string {
    const type = this.typesSoins.find(t => t.id === typeSoinId);
    return type?.libelle || '-';
  }

  getCategorieLabel(categorie: string): string {
    const labels: Record<string, string> = {
      'BASE': 'Base',
      'ESSENTIELLE': 'Essentielle',
      'COMPLEMENTAIRE': 'ComplÃ©mentaire',
      'SPECIALE': 'SpÃ©ciale'
    };
    return labels[categorie] || categorie;
  }

  getCategorieClass(categorie: string): string {
    const classes: Record<string, string> = {
      'BASE': 'bg-blue-100 text-blue-800',
      'ESSENTIELLE': 'bg-green-100 text-green-800',
      'COMPLEMENTAIRE': 'bg-yellow-100 text-yellow-800',
      'SPECIALE': 'bg-purple-100 text-purple-800'
    };
    return classes[categorie] || 'bg-gray-100 text-gray-800';
  }
}

