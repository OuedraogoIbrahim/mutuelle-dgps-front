import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommuneService } from '../../services/commune.service';
import { Commune, PagedResponse } from '../../models/commune.models';
import { NotificationService } from 'ui-kit';

type ImportResult = { success: boolean; message: string; createdCount: number; updatedCount: number; skippedCount: number; errors: string[] };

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

  // Import Excel
  showImportModal = false;
  importFile: File | null = null;
  importLoading = false;
  importResult: ImportResult | null = null;

  // Export Excel
  exportLoading = false;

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
      error: (err: any) => {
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
        this.notificationService.success('Commune supprimée avec succès');
        this.loadCommunes();
      },
      error: (err: any) => {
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

  // ── Export Excel ──────────────────────────────────────────────────────────

  exportExcel() {
    this.exportLoading = true;
    this.communeService.exportExcel().subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'communes.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
        this.exportLoading = false;
        this.notificationService.success('Export Excel réalisé avec succès');
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.exportLoading = false;
        this.notificationService.error(err.error?.message || 'Erreur lors de l\'export Excel.');
        this.cdr.detectChanges();
      }
    });
  }

  // ── Import Excel ──────────────────────────────────────────────────────────

  openImportModal() {
    this.showImportModal = true;
    this.importFile = null;
    this.importResult = null;
  }

  closeImportModal() {
    this.showImportModal = false;
    this.importFile = null;
    this.importResult = null;
  }

  onImportFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.importFile = input.files?.[0] ?? null;
    this.importResult = null;
  }

  confirmImport() {
    if (!this.importFile) return;
    this.importLoading = true;
    this.importResult = null;
    this.communeService.importExcel(this.importFile).subscribe({
      next: (res: any) => {
        this.importLoading = false;
        this.importResult = res as ImportResult;
        if (res.success) {
          this.notificationService.success(res.message || 'Import réalisé avec succès');
          this.loadCommunes();
        } else {
          this.notificationService.error(res.message || 'Des erreurs sont survenues lors de l\'import.');
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.importLoading = false;
        this.importResult = {
          success: false,
          message: err.error?.message || 'Erreur lors de l\'import Excel.',
          createdCount: 0,
          updatedCount: 0,
          skippedCount: 0,
          errors: err.error?.errors || []
        };
        this.notificationService.error(this.importResult!.message);
        this.cdr.detectChanges();
      }
    });
  }
}
