import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ConventionService } from '../../services/convention.service';
import { ConventionUnionResponse, ConventionUnionRequest, CentreSante, ConventionListResponse, Federation, ConventionType } from '../../models/convention.model';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-conventions',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './conventions.html',
  styleUrls: ['./conventions.css']
})
export class ConventionsComponent implements OnInit {
  private conventionService = inject(ConventionService);

  // State signals
  conventions = signal<ConventionUnionResponse[]>([]);
  centresSante = signal<CentreSante[]>([]);
  federations = signal<Federation[]>([]);
  loading = signal(true);
  isSubmitting = signal(false);
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  // Modale Ã©tat
  showCreateModal = signal(false);
  showDetailModal = signal(false);
  selectedConvention = signal<ConventionUnionResponse | null>(null);

  // Formulaire
  formData = signal({
    reference: '',
    dateDebut: '',
    type: 'CENTRE_SANTE' as ConventionType,
    centresSanteIds: [] as string[],
    federationIds: [] as string[],
    fichier: null as File | null
  });

  // Pagination
  currentPage = signal(0);
  pageSize = signal(20);
  totalPages = signal(0);
  totalElements = signal(0);

  // Filtres
  filterReference = signal('');
  filterDateDebut = signal('');
  filterCentreSanteId = signal('');
  filterFederationId = signal('');

  // Computed
  isFormValid = computed(() => {
    const form = this.formData();
    const hasValidType = form.type === 'CENTRE_SANTE' || form.type === 'FEDERATION';
    const hasValidDate = form.dateDebut;
    
    if (form.type === 'CENTRE_SANTE') {
      return hasValidType && hasValidDate && form.centresSanteIds.length > 0;
    } else {
      return hasValidType && hasValidDate && form.federationIds.length > 0;
    }
  });

  activeConventionsCount = computed(() => {
    return this.conventions().filter(c => c.estActif).length;
  });

  ngOnInit() {
    this.loadConventions();
    this.loadCentresSante();
    this.loadFederations();
  }

  /**
   * Charge les conventions de l'union
   */
  loadConventions(page: number = 0) {
    this.loading.set(true);
    this.error.set(null);

    this.conventionService.getAll(
      this.filterReference(),
      this.filterDateDebut(),
      this.filterCentreSanteId(),
      this.filterFederationId(),
      page,
      this.pageSize()
    ).subscribe({
      next: (response: ConventionListResponse) => {
        this.conventions.set(response.content);
        this.totalPages.set(response.totalPages);
        this.totalElements.set(response.totalElements);
        this.currentPage.set(response.number);
        this.loading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors du chargement des conventions');
        this.loading.set(false);
      }
    });
  }

  /**
   * Charge la liste des centres de santÃ©
   */
  loadCentresSante() {
    this.conventionService.getCentresSante().subscribe({
      next: (response) => {
        this.centresSante.set(response.data || []);
      },
      error: (err) => {
      }
    });
  }

  /**
   * Charge la liste des fÃ©dÃ©rations
   */
  loadFederations() {
    this.conventionService.getFederations().subscribe({
      next: (response) => {
        this.federations.set(response.data || []);
      },
      error: (err) => {
      }
    });
  }

  /**
   * Ouvre la modale de crÃ©ation
   */
  openCreateModal() {
    this.resetFormData();
    this.showCreateModal.set(true);
  }

  /**
   * Ferme la modale de crÃ©ation
   */
  closeCreateModal() {
    this.showCreateModal.set(false);
    this.resetFormData();
  }

  /**
   * RÃ©initialise les donnÃ©es du formulaire
   */
  resetFormData() {
    this.formData.set({
      reference: '',
      dateDebut: '',
      type: 'CENTRE_SANTE',
      centresSanteIds: [],
      federationIds: [],
      fichier: null
    });
    this.error.set(null);
  }

  /**
   * Change le type de convention
   */
  changeType(type: ConventionType) {
    const currentFormData = this.formData();
    this.formData.set({
      ...currentFormData,
      type: type,
      centresSanteIds: [],
      federationIds: []
    });
  }

  /**
   * GÃ¨re la sÃ©lection de fichier
   */
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Valider format PDF
      if (file.type !== 'application/pdf') {
        this.error.set('Seuls les fichiers PDF sont acceptÃ©s');
        return;
      }
      
      // Valider taille (max 10 MB)
      if (file.size > 10 * 1024 * 1024) {
        this.error.set('La taille du fichier ne doit pas dÃ©passer 10 MB');
        return;
      }
      
      const currentFormData = this.formData();
      this.formData.set({
        ...currentFormData,
        fichier: file
      });
      this.error.set(null);
    }
  }

  /**
   * Bascule la sÃ©lection d'un centre de santÃ©
   */
  toggleCentre(centreId: string) {
    const currentFormData = this.formData();
    const centresIds = currentFormData.centresSanteIds;
    
    const index = centresIds.indexOf(centreId);
    if (index > -1) {
      centresIds.splice(index, 1);
    } else {
      centresIds.push(centreId);
    }
    
    this.formData.set({
      ...currentFormData,
      centresSanteIds: [...centresIds]
    });
  }

  /**
   * Bascule la sÃ©lection d'une fÃ©dÃ©ration
   */
  toggleFederation(federationId: string) {
    const currentFormData = this.formData();
    const federationIds = currentFormData.federationIds;
    
    const index = federationIds.indexOf(federationId);
    if (index > -1) {
      federationIds.splice(index, 1);
    } else {
      federationIds.push(federationId);
    }
    
    this.formData.set({
      ...currentFormData,
      federationIds: [...federationIds]
    });
  }

  /**
   * CrÃ©e une nouvelle convention
   */
  createConvention() {
    if (!this.isFormValid()) {
      this.error.set('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.isSubmitting.set(true);
    this.error.set(null);

    const dto: ConventionUnionRequest = {
      reference: this.formData().reference || undefined,
      dateDebut: this.formData().dateDebut,
      type: this.formData().type,
      centresSanteIds: this.formData().type === 'CENTRE_SANTE' ? this.formData().centresSanteIds : undefined,
      federationIds: this.formData().type === 'FEDERATION' ? this.formData().federationIds : undefined
    };

    this.conventionService.create(dto, this.formData().fichier || undefined).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        this.successMessage.set('Convention crÃ©Ã©e avec succÃ¨s');
        this.closeCreateModal();
        this.loadConventions(0);
        
        setTimeout(() => {
          this.successMessage.set(null);
        }, 3000);
      },
      error: (err) => {
        const errorMsg = err.error?.message || 'Erreur lors de la crÃ©ation de la convention';
        this.error.set(errorMsg);
        this.isSubmitting.set(false);
      }
    });
  }

  /**
   * Ouvre la modale de dÃ©tail
   */
  openDetailModal(convention: ConventionUnionResponse) {
    this.selectedConvention.set(convention);
    this.showDetailModal.set(true);
  }

  /**
   * Ferme la modale de dÃ©tail
   */
  closeDetailModal() {
    this.showDetailModal.set(false);
    this.selectedConvention.set(null);
  }

  /**
   * Bascule le statut actif/inactif d'une convention
   */
  toggleActif(convention: ConventionUnionResponse) {
    if (confirm('ÃŠtes-vous sÃ»r de vouloir modifier l\'Ã©tat actif de cette convention ?')) {
      this.conventionService.toggleActif(convention.id).subscribe({
        next: (response) => {
          this.successMessage.set(
            response.estActif ? 'Convention activÃ©e avec succÃ¨s' : 'Convention dÃ©sactivÃ©e avec succÃ¨s'
          );
          this.loadConventions(this.currentPage());
          
          setTimeout(() => {
            this.successMessage.set(null);
          }, 3000);
        },
        error: (err) => {
          const errorMsg = err.error?.message || 'Erreur lors de la modification du statut';
          this.error.set(errorMsg);
          
          // Recharger pour avoir l'Ã©tat correct
          this.loadConventions(this.currentPage());
          
          setTimeout(() => {
            this.error.set(null);
          }, 3000);
        }
      });
    }
  }

  /**
   * Supprime une convention
   */
  deleteConvention(convention: ConventionUnionResponse) {
    if (confirm('ÃŠtes-vous sÃ»r de vouloir supprimer cette convention ?')) {
      this.conventionService.delete(convention.id).subscribe({
        next: () => {
          this.successMessage.set('Convention supprimÃ©e avec succÃ¨s');
          this.loadConventions(0);
          
          setTimeout(() => {
            this.successMessage.set(null);
          }, 3000);
        },
        error: (err) => {
          const errorMsg = err.error?.message || 'Erreur lors de la suppression';
          this.error.set(errorMsg);
          
          setTimeout(() => {
            this.error.set(null);
          }, 3000);
        }
      });
    }
  }

  /**
   * TÃ©lÃ©charge le fichier d'une convention
   */
  downloadFile(convention: ConventionUnionResponse) {
    if (!convention.fichierConvention) {
      this.error.set('Aucun fichier disponible pour cette convention');
      return;
    }

    this.conventionService.downloadFile(convention.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `convention_${convention.reference || convention.id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.error.set('Erreur lors du tÃ©lÃ©chargement du fichier');
      }
    });
  }

  /**
   * Filtre et recharge les conventions
   */
  applyFilters() {
    this.currentPage.set(0);
    this.loadConventions(0);
  }

  /**
   * RÃ©initialise les filtres
   */
  resetFilters() {
    this.filterReference.set('');
    this.filterDateDebut.set('');
    this.filterCentreSanteId.set('');
    this.filterFederationId.set('');
    this.currentPage.set(0);
    this.loadConventions(0);
  }

  /**
   * Change de page
   */
  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages()) {
      this.loadConventions(page);
    }
  }

  /**
   * Formate la date pour l'affichage
   */
  formatDate(dateString: string): string {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  }

  /**
   * Retourne la classe CSS du badge selon le statut actif
   */
  getStatusBadgeClass(estActif: boolean): string {
    return estActif
      ? 'bg-green-100 text-green-800'
      : 'bg-gray-100 text-gray-800';
  }
}

