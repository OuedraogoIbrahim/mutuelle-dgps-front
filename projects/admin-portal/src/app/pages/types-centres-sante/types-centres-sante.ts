import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { TypeCentreSanteService } from '../../../../../core/src/public-api';
import { TypeCentreSante } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
  selector: 'app-types-centres-sante',
  templateUrl: './types-centres-sante.html',
  standalone: true,
  imports: [CommonModule, RouterLink]
})
export class TypesCentresSanteComponent implements OnInit {
  types: TypeCentreSante[] = [];
  loading = false;
  error = '';

  showDeleteModal = false;
  currentItem: TypeCentreSante | null = null;

  private typeService = inject(TypeCentreSanteService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  ngOnInit() {
    this.loadTypes();
  }

  loadTypes() {
    this.loading = true;
    this.error = '';

    this.typeService.getAll().subscribe({
      next: (data: TypeCentreSante[]) => {
        this.types = data || [];
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement des types de centres';
        this.loading = false;
        this.types = [];
      }
    });
  }

  toggleActif(type: TypeCentreSante) {
    this.typeService.toggleActif(type.id, !type.actif).subscribe({
      next: () => {
        this.loadTypes();
        this.notificationService.success(
          type.actif ? 'Type de centre dÃ©sactivÃ©' : 'Type de centre activÃ©'
        );
      },
      error: (err: any) => {
        this.notificationService.error('Erreur lors de la modification du statut');
      }
    });
  }

  openDeleteModal(item: TypeCentreSante) {
    this.currentItem = item;
    this.showDeleteModal = true;
  }

  closeModals() {
    this.showDeleteModal = false;
    this.currentItem = null;
  }

  confirmDelete() {
    if (!this.currentItem) return;

    this.typeService.delete(this.currentItem.id).subscribe({
      next: () => {
        this.loadTypes();
        this.closeModals();
        this.notificationService.success('Type de centre supprimÃ© avec succÃ¨s');
      },
      error: (err: any) => {
        this.notificationService.error('Erreur lors de la suppression');
      }
    });
  }

  getNiveauLabel(niveau: string): string {
    const labels: Record<string, string> = {
      'PRIMAIRE': 'Primaire',
      'SECONDAIRE': 'Secondaire',
      'TERTIAIRE': 'Tertiaire'
    };
    return labels[niveau] || niveau;
  }

  getNiveauClass(niveau: string): string {
    const classes: Record<string, string> = {
      'PRIMAIRE': 'bg-green-100 text-green-800',
      'SECONDAIRE': 'bg-blue-100 text-blue-800',
      'TERTIAIRE': 'bg-purple-100 text-purple-800'
    };
    return classes[niveau] || 'bg-gray-100 text-gray-800';
  }
}

