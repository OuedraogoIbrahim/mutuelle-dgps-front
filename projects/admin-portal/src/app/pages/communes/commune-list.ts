import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommuneService } from '../../services/commune.service';
import { Commune, PagedResponse } from '../../models/commune.models';
import { NotificationService } from 'ui-kit';

@Component({
  selector: 'app-commune-list',
  templateUrl: './commune-list.html',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class CommuneListComponent implements OnInit {
  communes: Commune[] = [];
  pagedResponse: PagedResponse<Commune> | null = null;
  searchQuery = '';
  loading = false;
  error = '';
  page = 0;
  size = 10;

  showDeleteModal = false;
  communeToDelete: Commune | null = null;

  private communeService = inject(CommuneService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private notificationService = inject(NotificationService);

  ngOnInit() {
    this.loadCommunes();
  }

  loadCommunes() {
    this.loading = true;
    this.error = '';
    this.communeService.getAllCommunes(this.page, this.size, this.searchQuery).subscribe({
      next: (response) => {
        this.pagedResponse = response;
        this.communes = response.content;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Impossible de charger les communes.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onFilterChange() {
    this.page = 0;
    this.loadCommunes();
  }

  changePage(newPage: number) {
    if (newPage < 0 || (this.pagedResponse && newPage >= (this.pagedResponse.page?.totalPages || 0))) return;
    this.page = newPage;
    this.loadCommunes();
  }

  viewCommune(id: string) {
    this.router.navigate(['/communes', id]);
  }

  editCommune(id: string) {
    this.router.navigate(['/communes', id, 'edit']);
  }

  openDeleteModal(commune: Commune) {
    this.communeToDelete = commune;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.communeToDelete = null;
  }

  confirmDelete() {
    if (!this.communeToDelete?.id) return;
    this.loading = true;
    this.communeService.deleteCommune(this.communeToDelete.id).subscribe({
      next: () => {
        this.closeDeleteModal();
        this.notificationService.success('Commune supprimÃ©e avec succÃ¨s');
        this.loadCommunes();
      },
      error: (err) => {
        this.error = err.error?.message || 'Impossible de supprimer la commune.';
        this.notificationService.error(this.error);
        this.loading = false;
        this.closeDeleteModal();
        this.cdr.detectChanges();
      }
    });
  }

  createCommune() {
    this.router.navigate(['/communes/new']);
  }
}

