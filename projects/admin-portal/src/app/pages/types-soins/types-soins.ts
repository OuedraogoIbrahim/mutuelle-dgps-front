import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { TypeSoinService } from '../../../../../core/src/public-api';
import { TypeSoin } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
  selector: 'app-types-soins',
  templateUrl: './types-soins.html',
  standalone: true,
  imports: [CommonModule, RouterLink]
})
export class TypesSoinsComponent implements OnInit {
  types: TypeSoin[] = [];
  loading = false;
  error = '';

  showDeleteModal = false;
  currentItem: TypeSoin | null = null;

  private typeSoinService = inject(TypeSoinService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  ngOnInit() {
    this.loadTypes();
  }

  loadTypes() {
    this.loading = true;
    this.error = '';

    this.typeSoinService.getAll().subscribe({
      next: (data: TypeSoin[]) => {
        this.types = data || [];
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement des types de soins';
        this.loading = false;
        this.types = [];
      }
    });
  }

  toggleActif(type: TypeSoin) {
    this.typeSoinService.toggleActif(type.id, !type.actif).subscribe({
      next: () => {
        this.loadTypes();
        this.notificationService.success(
          type.actif ? 'Type de soin dÃ©sactivÃ©' : 'Type de soin activÃ©'
        );
      },
      error: (err: any) => {
        this.notificationService.error('Erreur lors de la modification du statut');
      }
    });
  }

  openDeleteModal(item: TypeSoin) {
    this.currentItem = item;
    this.showDeleteModal = true;
  }

  closeModals() {
    this.showDeleteModal = false;
    this.currentItem = null;
  }

  confirmDelete() {
    if (!this.currentItem) return;

    this.typeSoinService.delete(this.currentItem.id).subscribe({
      next: () => {
        this.loadTypes();
        this.closeModals();
        this.notificationService.success('Type de soin supprimÃ© avec succÃ¨s');
      },
      error: (err: any) => {
        this.notificationService.error('Erreur lors de la suppression');
      }
    });
  }
}

