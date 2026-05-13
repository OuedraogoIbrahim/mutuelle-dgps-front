import { Component, OnInit, AfterViewInit, inject, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ComptabiliteService } from './comptabilite.service';
import { OperationResponse, OperationListResponse, OperationListResponsePaginated } from './comptabilite.models';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-comptabilite-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './comptabilite-list.html'
})
export class ComptabiliteList implements OnInit, AfterViewInit {
  private comptabiliteService = inject(ComptabiliteService);

  // Signaux pour gérer l'état
  operations = signal<OperationResponse[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  // Filtres
  filterDateDebut = signal<string>('');
  filterDateFin = signal<string>('');
  filterSens = signal<'RECETTE' | 'DEPENSE' | ''>('');
  filterLibelle = signal('');

  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);

  // Modals
  showDetailsModal = signal(false);
  selectedOperation = signal<OperationResponse | null>(null);

  // Export
  showExportMenu = signal(false);
  isExporting = signal(false);

  // Statistiques
  totalRecettes = signal(0);
  totalDepenses = signal(0);
  solde = signal(0);
  operationsRecette = signal(0);
  operationsDepense = signal(0);

  ngOnInit(): void {
    this.loadOperations();
    this.loadStatistiques();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }



  loadStatistiques(): void {
    this.comptabiliteService.getStatistiques().subscribe({
      next: (stats) => {
        this.totalRecettes.set(stats.totalRecettes || 0);
        this.totalDepenses.set(stats.totalDepenses || 0);
        this.solde.set(stats.solde || 0);
        this.operationsRecette.set(stats.operationsRecette || 0);
        this.operationsDepense.set(stats.operationsDepense || 0);
      },
      error: (error) => {
        // En cas d'erreur 403, initialiser les valeurs par défaut
        this.totalRecettes.set(0);
        this.totalDepenses.set(0);
        this.solde.set(0);
        this.operationsRecette.set(0);
        this.operationsDepense.set(0);
      }
    });
  }

  applyFilters(): void {
    // Réinitialiser à la première page
    this.currentPage.set(0);
    this.loadOperations();
  }

  loadOperations(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    // Déterminer le tri par défaut (date décroissante)
    const sort = 'dateOperation,desc';

    // Récupérer les valeurs des filtres
    const libelle = this.filterLibelle() || undefined;
    const dateDebut = this.filterDateDebut() || undefined;
    const dateFin = this.filterDateFin() || undefined;
    const sens = this.filterSens() || undefined;

    this.comptabiliteService.getOperations(
      this.currentPage(), 
      this.pageSize(), 
      sort,
      libelle,
      dateDebut,
      dateFin,
      sens as 'RECETTE' | 'DEPENSE' | undefined
    ).subscribe({
      next: (response: OperationListResponsePaginated) => {
        this.operations.set(response.content);
        this.totalPages.set(response.totalPages);
        this.totalElements.set(response.totalElements);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        this.errorMessage.set('Impossible de charger les opérations');
        this.isLoading.set(false);
      }
    });
  }

  clearFilters(): void {
    this.filterDateDebut.set('');
    this.filterDateFin.set('');
    this.filterSens.set('');
    this.filterLibelle.set('');
    this.loadOperations();
  }

  getFormattedDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  }

  getFormattedAmount(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  getFilteredOperations(): OperationResponse[] {
    // Les filtres sont maintenant appliqués au niveau de l'API
    // Cette méthode n'est plus nécessaire mais est conservée pour compatibilité
    return this.operations();
  }

  openDetailsModal(operation: OperationResponse): void {
    this.selectedOperation.set(operation);
    this.showDetailsModal.set(true);
  }

  closeDetailsModal(): void {
    this.showDetailsModal.set(false);
    setTimeout(() => this.selectedOperation.set(null), 300);
  }

  toggleExportMenu(): void {
    this.showExportMenu.set(!this.showExportMenu());
  }

  closeExportMenu(): void {
    this.showExportMenu.set(false);
  }

  exportAll(): void {
    this.performExport(undefined, undefined, undefined);
  }

  exportRecettes(): void {
    this.performExport('RECETTE', undefined, undefined);
  }

  exportDepenses(): void {
    this.performExport('DEPENSE', undefined, undefined);
  }

  exportFiltered(): void {
    const dateDebut = this.filterDateDebut() || undefined;
    const dateFin = this.filterDateFin() || undefined;
    const type = this.filterSens() || undefined;
    this.performExport(type as 'RECETTE' | 'DEPENSE' | undefined, dateDebut, dateFin);
  }

  private performExport(type?: 'RECETTE' | 'DEPENSE', dateDebut?: string, dateFin?: string): void {
    this.isExporting.set(true);
    this.closeExportMenu();

    this.comptabiliteService.exportOperations(type, dateDebut, dateFin).subscribe({
      next: (blob: Blob) => {
        this.downloadFile(blob, type, dateDebut, dateFin);
        this.isExporting.set(false);
      },
      error: (error: any) => {
        this.errorMessage.set('Erreur lors de l\'export des opérations');
        this.isExporting.set(false);
      }
    });
  }

  private downloadFile(blob: Blob, type?: string, dateDebut?: string, dateFin?: string): void {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    
    // Générer le nom du fichier
    let filename = 'operations';
    if (type) filename += `_${type.toLowerCase()}`;
    if (dateDebut && dateFin) {
      const debut = dateDebut.split('-').reverse().join('-');
      const fin = dateFin.split('-').reverse().join('-');
      filename += `_${debut}_to_${fin}`;
    }
    filename += `_${new Date().toISOString().split('T')[0]}.xlsx`;
    
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  exportToExcel(): void {
    // Récupérer les filtres actuels
    const libelle = this.filterLibelle() || undefined;
    const dateDebut = this.filterDateDebut() || undefined;
    const dateFin = this.filterDateFin() || undefined;
    const sens = this.filterSens() || undefined;

    this.isLoading.set(true);

    // Récupérer toutes les opérations avec une pagination élevée
    this.comptabiliteService.getOperations(
      0,
      1000, // Augmenter la taille pour récupérer plus de données
      'dateOperation,desc',
      libelle,
      dateDebut,
      dateFin,
      sens as 'RECETTE' | 'DEPENSE' | undefined
    ).subscribe({
      next: (response) => {
        this.generateExcelFile(response.content);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Erreur lors de l\'export des opérations');
        this.isLoading.set(false);
      }
    });
  }

  private generateExcelFile(operations: OperationResponse[]): void {
    // Créer les en-têtes
    const headers = ['Date', 'Libellé', 'Nature', 'Type', 'Montant (FCFA)', 'Code Comptable', 'Référence Externe'];

    // Créer les lignes de données
    const rows = operations.map(op => [
      new Date(op.dateOperation).toLocaleDateString('fr-FR'),
      op.libelle,
      op.nature?.intitule || '',
      op.sens === 'RECETTE' ? 'Recette' : 'Dépense',
      op.montant?.toString() || '0',
      op.codeComptable || '',
      op.referenceExterne || ''
    ]);

    // Créer un document HTML que Excel reconnaît
    const html = this.createExcelHTML(headers, rows);
    
    // Créer le blob avec BOM UTF-8
    const bom = '\ufeff';
    const blob = new Blob([bom + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });

    // Créer un lien et déclencher le téléchargement
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `operations-${new Date().toISOString().split('T')[0]}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  private createExcelHTML(headers: string[], rows: string[][]): string {
    // Créer une table HTML que Excel reconnaît et ouvre directement
    let tableHTML = '<table border="1" cellpadding="5" cellspacing="0">';
    
    // En-têtes
    tableHTML += '<tr style="background-color: #4472C4; color: white; font-weight: bold;">';
    headers.forEach(header => {
      tableHTML += `<td>${header}</td>`;
    });
    tableHTML += '</tr>';
    
    // Données
    rows.forEach(row => {
      tableHTML += '<tr>';
      row.forEach(cell => {
        tableHTML += `<td>${cell.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>`;
      });
      tableHTML += '</tr>';
    });
    
    tableHTML += '</table>';
    
    // Document HTML complet
    const html = `
    <html xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office">
    <head>
      <meta charset="UTF-8">
      <title>Opérations Comptables</title>
      <style>
        body { font-family: Arial, sans-serif; }
        table { border-collapse: collapse; width: 100%; }
        td { padding: 8px; border: 1px solid #ccc; }
        tr:first-child td { background-color: #4472C4; color: white; font-weight: bold; }
      </style>
    </head>
    <body>
      <h2>Opérations Comptables</h2>
      <p>Généré le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
      ${tableHTML}
    </body>
    </html>
    `;
    
    return html;
  }

  generateReport(): void {
    // Méthode supprimée - le bouton Rapport journal n'existe plus dans le template
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1);
      this.loadOperations();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(p => p + 1);
      this.loadOperations();
    }
  }
}
