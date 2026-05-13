import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ConventionService, MutuelleService, CentreSanteService, ConventionMutuelleCentre, Mutuelle, CentreSante } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
  selector: 'app-conventions',
  templateUrl: './conventions.html',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink]
})
export class ConventionsComponent implements OnInit {
  conventions: ConventionMutuelleCentre[] = [];
  mutuelles: Mutuelle[] = [];
  centres: CentreSante[] = [];
  loading = false;
  error = '';

  showDeleteModal = false;
  currentItem: ConventionMutuelleCentre | null = null;

  filterStatus: string = 'ALL';

  private conventionService = inject(ConventionService);
  private mutuelleService = inject(MutuelleService);
  private centreService = inject(CentreSanteService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  ngOnInit() {
    this.loadMutuelles();
    this.loadCentres();
    this.loadConventions();
  }

  loadMutuelles() {
    this.mutuelleService.getAll().subscribe({
      next: (data: Mutuelle[]) => {
        this.mutuelles = data || [];
      },
      error: (err: any) => {
      }
    });
  }

  loadCentres() {
    this.centreService.getAll().subscribe({
      next: (data: CentreSante[]) => {
        this.centres = data || [];
      },
      error: (err: any) => {
      }
    });
  }

  loadConventions() {
    this.loading = true;
    this.error = '';

    this.conventionService.getAll().subscribe({
      next: (data: ConventionMutuelleCentre[]) => {
        this.conventions = data || [];
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement des conventions';
        this.loading = false;
        this.conventions = [];
      }
    });
  }

  get filteredConventions(): ConventionMutuelleCentre[] {
    const now = new Date();
    return this.conventions.filter(c => {
      if (this.filterStatus === 'ACTIVE') {
        return c.dateDebut <= now && (!c.dateFin || c.dateFin >= now) && c.statut === 'ACTIVE';
      } else if (this.filterStatus === 'EXPIRED') {
        return c.dateFin && c.dateFin < now;
      } else if (this.filterStatus === 'INACTIVE') {
        return c.statut === 'SUSPENDUE' || c.statut === 'RESILIEE';
      }
      return true;
    });
  }

  toggleActif(convention: ConventionMutuelleCentre) {
    this.conventionService.toggleActif(convention.id, convention.statut !== 'ACTIVE').subscribe({
      next: () => {
        this.loadConventions();
        this.notificationService.success(
          convention.statut === 'ACTIVE' ? 'Convention suspendue' : 'Convention activÃ©e'
        );
      },
      error: (err: any) => {
        this.notificationService.error('Erreur lors de la modification du statut');
      }
    });
  }

  openDeleteModal(item: ConventionMutuelleCentre) {
    this.currentItem = item;
    this.showDeleteModal = true;
  }

  closeModals() {
    this.showDeleteModal = false;
    this.currentItem = null;
  }

  confirmDelete() {
    if (!this.currentItem) return;

    this.conventionService.delete(this.currentItem.id).subscribe({
      next: () => {
        this.loadConventions();
        this.closeModals();
        this.notificationService.success('Convention supprimÃ©e avec succÃ¨s');
      },
      error: (err: any) => {
        this.notificationService.error('Erreur lors de la suppression');
      }
    });
  }

  getMutuelleNom(mutuelleId: string): string {
    const mutuelle = this.mutuelles.find(m => m.id === mutuelleId);
    return mutuelle?.nom || '-';
  }

  getCentreNom(centreId: string): string {
    const centre = this.centres.find(c => c.id === centreId);
    return centre?.nom || '-';
  }

  isActive(convention: ConventionMutuelleCentre): boolean {
    const now = new Date();
    return convention.dateDebut <= now && (!convention.dateFin || convention.dateFin >= now) && convention.statut === 'ACTIVE';
  }

  isExpired(convention: ConventionMutuelleCentre): boolean {
    return convention.dateFin ? convention.dateFin < new Date() : false;
  }
}

