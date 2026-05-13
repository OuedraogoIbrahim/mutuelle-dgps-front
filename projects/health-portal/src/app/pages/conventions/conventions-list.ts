import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ConventionService } from '../../services/convention.service';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { Convention, StatutConvention, STATUT_CONVENTION_LABELS } from '../../models/convention.models';
import { Mutuelle } from '../../models/acte-medical.models';

@Component({
  selector: 'app-conventions-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './conventions-list.html'
})
export class ConventionsListComponent implements OnInit, AfterViewInit {
  private conventionService = inject(ConventionService);
  private acteMedicalService = inject(ActeMedicalService);

  // Signals
  conventions = signal<Convention[]>([]);
  mutuelles = signal<Mutuelle[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  
  // Filtres
  selectedStatut = signal<string>('ACTIVE');
  selectedMutuelleName = signal<string>(''); // Stocke le nom de la mutuelle pour l'affichage
  searchReference = signal<string>('');
  
  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalElements = signal(0);
  totalPages = signal(0);
  hasNext = signal(false);
  hasPrevious = signal(false);
  
  // Statuts disponibles
  statuts = Object.values(StatutConvention);
  
  // Helper functions
  getStatutLabel = (statut: string) => STATUT_CONVENTION_LABELS[statut as keyof typeof STATUT_CONVENTION_LABELS] || statut;
  
  // Expose Math for template
  protected readonly Math = Math;

  ngOnInit(): void {
    this.loadMutuelles();
    this.loadConventions();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  /**
   * Charge la liste des mutuelles pour le filtre (mÃªme logique que les actes mÃ©dicaux)
   */
  loadMutuelles(): void {
    this.acteMedicalService.getMutuelles().subscribe({
      next: (response) => {
        this.mutuelles.set(response.content);
      },
      error: (error) => {
      }
    });
  }

  /**
   * Retrouve l'ID de la mutuelle Ã  partir de son nom
   */
  getMutuelleIdFromName(name: string): string {
    const mutuelle = this.mutuelles().find(m => m.nom === name);
    return mutuelle?.id || '';
  }

  /**
   * Charge la liste des conventions
   */
  loadConventions(page: number = 0): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const mutuelleId = this.getMutuelleIdFromName(this.selectedMutuelleName());

    this.conventionService.getConventions(
      this.selectedStatut(),
      this.searchReference() || undefined,
      mutuelleId || undefined,
      page,
      this.pageSize()
    ).subscribe({
      next: (response) => {
        console.log('âœ… DÃ©tail conventions:', response.data?.map((c: Convention) => ({
          id: c.id,
          reference: c.reference,
          fichierConvention: c.fichierConvention,
          mutuelleNom: c.mutuelleNom
        })));
        this.conventions.set(response.data);
        this.currentPage.set(response.currentPage);
        this.totalElements.set(response.totalItems);
        this.totalPages.set(response.totalPages);
        this.hasNext.set(response.hasNext);
        this.hasPrevious.set(response.hasPrevious);
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error) => {
        
        let message = 'Impossible de charger les conventions.';
        if (error.status === 0) {
          message = 'Le serveur backend n\'est pas accessible.';
        } else if (error.status === 404) {
          message = 'Endpoint API non trouvÃ©.';
        } else if (error.status === 401 || error.status === 403) {
          message = 'AccÃ¨s non autorisÃ©. Veuillez vous reconnecter.';
        } else if (error.error?.message) {
          message = error.error.message;
        }
        
        this.errorMessage.set(message);
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Applique les filtres et recharge
   */
  applyFilters(): void {
    this.currentPage.set(0);
    this.loadConventions(0);
  }

  /**
   * RÃ©initialise tous les filtres
   */
  resetFilters(): void {
    this.selectedStatut.set('ACTIVE');
    this.selectedMutuelleName.set('');
    this.searchReference.set('');
    this.currentPage.set(0);
    this.loadConventions(0);
  }

  /**
   * Navigation pagination
   */
  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      this.loadConventions(page);
    }
  }

  previousPage(): void {
    if (this.hasPrevious()) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  nextPage(): void {
    if (this.hasNext()) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  /**
   * TÃ©lÃ©charge le document PDF d'une convention
   */
  downloadDocument(convention: Convention): void {
    if (!convention.fichierConvention) {
      return;
    }

    this.conventionService.downloadDocument(convention.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${convention.reference}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      },
      error: (error) => {
        alert('Erreur lors du tÃ©lÃ©chargement du document');
      }
    });
  }

  /**
   * Retourne le badge CSS selon le statut
   */
  getStatutBadge(convention: Convention): string {
    return convention.estActif
      ? 'px-3 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800'
      : 'px-3 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-800';
  }

  /**
   * Retourne le texte du badge selon le statut
   */
  getStatutText(convention: Convention): string {
    return convention.estActif ? 'Active' : 'Inactive';
  }

  /**
   * Formate une date
   */
  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }

  /**
   * Bascule le statut d'une convention
   */
  toggleActif(convention: Convention): void {
    this.conventionService.toggleActif(convention.id).subscribe({
      next: (updatedConvention) => {
        
        // Mise Ã  jour de la convention dans la liste
        const updatedConventions = this.conventions().map(c => 
          c.id === updatedConvention.id ? updatedConvention : c
        );
        this.conventions.set(updatedConventions);
        
        const action = updatedConvention.estActif ? 'activÃ©e' : 'dÃ©sactivÃ©e';
        const message = `La convention "${updatedConvention.reference}" a Ã©tÃ© ${action} avec succÃ¨s`;
        this.successMessage.set(message);
        this.errorMessage.set(null);
        
        // Cacher le message aprÃ¨s 3 secondes
        setTimeout(() => this.successMessage.set(null), 3000);
        setTimeout(() => createIcons({ icons }), 0);
      },
      error: (err) => {
        // GÃ¨re les diffÃ©rentes structures d'erreur du backend
        let errorMessage = 'Erreur lors du changement de statut de la convention';
        
        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.error?.error?.message) {
          errorMessage = err.error.error.message;
        } else if (typeof err.error === 'string') {
          errorMessage = err.error;
        }
        
        this.errorMessage.set(errorMessage);
        this.successMessage.set(null);
        
        // Cacher le message aprÃ¨s 5 secondes
        setTimeout(() => this.errorMessage.set(null), 5000);
      }
    });
  }
}

