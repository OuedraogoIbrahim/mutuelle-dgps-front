import { Component, signal, inject, OnInit, AfterViewInit, LOCALE_ID } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import localeFr from '@angular/common/locales/fr';
import { ActualiteAdminService } from '../../services/actualite-admin.service';
import { ActualiteAdmin, StatutActualite } from '../../models/actualite-admin.model';
import { ConfigurationService } from '../../services/configuration.service';
import { NotificationService } from 'ui-kit';

registerLocaleData(localeFr);

@Component({
  selector: 'app-actualites-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],
  templateUrl: './actualites-list.component.html'
})
export class ActualitesListComponent implements OnInit, AfterViewInit {
  private actualiteService = inject(ActualiteAdminService);
  private configurationService = inject(ConfigurationService);
  private notificationService = inject(NotificationService);

  actualites = signal<ActualiteAdmin[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  // Pagination
  currentPage = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  pageSize = 10;

  // Filtres
  selectedStatut = signal<StatutActualite | undefined>(undefined);
  selectedMutuelleId = signal<string>('');
  selectedType = signal<string | undefined>(undefined);

  statutOptions: { label: string; value: StatutActualite | undefined }[] = [
    { label: 'Tous', value: undefined },
    { label: 'Soumis', value: 'SOUMIS' },
    { label: 'PubliÃ©', value: 'PUBLIE' },
    { label: 'RejetÃ©', value: 'REJETE' },
    { label: 'ArchivÃ©', value: 'ARCHIVE' }
  ];

  typeOptions: { label: string; value: string | undefined }[] = [
    { label: 'Tous', value: undefined },
    { label: 'Admin', value: 'ADMIN' },
    { label: 'Mutuelle', value: 'MUTUELLE' },
    { label: 'FÃ©dÃ©ration', value: 'FEDERATION' },
    { label: 'Union', value: 'UNION' },
    { label: 'Structure d\'appui', value: 'STRUCTURE_APPUI' }
  ];

  // Modals
  showDetailsModal = signal(false);
  showRejetModal = signal(false);
  showDeleteModal = signal(false);
  showValidationModal = signal(false);
  showModifierDateModal = signal(false);
  selectedActualite = signal<ActualiteAdmin | null>(null);

  // Formulaire de rejet
  motifRejet = signal('');
  isSubmittingRejet = signal(false);

  // Formulaire de validation
  dateValidite = signal('');
  isSubmittingValidation = signal(false);

  // Formulaire de modification date de validitÃ©
  nouvelleDateValidite = signal('');
  isSubmittingDateValidite = signal(false);

  ngOnInit(): void {
    this.loadActualites();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      createIcons({ icons });
    }, 100);
  }

  loadActualites(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);


    this.actualiteService.getActualites(
      this.currentPage(),
      this.pageSize,
      this.selectedStatut(),
      this.selectedMutuelleId() || undefined,
      this.selectedType()
    ).subscribe({
      next: (response) => {
        console.log('ðŸ“Š Structure de la rÃ©ponse:', {
          hasContent: !!response.content,
          contentLength: response.content?.length,
          totalElements: response.page.totalElements,
          totalPages: response.page.totalPages,
          currentPage: response.page.number,
          responseKeys: Object.keys(response)
        });
        this.actualites.set(response.content || []);
        this.totalPages.set(response.page.totalPages || 0);
        this.totalElements.set(response.page.totalElements || 0);
        this.currentPage.set(response.page.number || 0);
        this.isLoading.set(false);

        setTimeout(() => {
          createIcons({ icons });
        }, 100);
      },
      error: (error) => {
        this.errorMessage.set(error.error?.message || 'Erreur lors du chargement des actualitÃ©s');
        this.isLoading.set(false);
      }
    });
  }

  filterByStatut(statut: StatutActualite | undefined): void {
    this.selectedStatut.set(statut);
    this.currentPage.set(0);
    this.loadActualites();
  }

  filterByType(type: string | undefined): void {
    this.selectedType.set(type);
    this.currentPage.set(0);
    this.loadActualites();
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.set(this.currentPage() - 1);
      this.loadActualites();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadActualites();
    }
  }

  openDetailsModal(actualite: ActualiteAdmin): void {
    this.selectedActualite.set(actualite);
    this.showDetailsModal.set(true);
  }

  closeDetailsModal(): void {
    this.showDetailsModal.set(false);
    this.selectedActualite.set(null);
  }

  openRejetModal(actualite: ActualiteAdmin): void {
    this.selectedActualite.set(actualite);
    this.motifRejet.set('');
    this.showRejetModal.set(true);
  }

  closeRejetModal(): void {
    this.showRejetModal.set(false);
    this.selectedActualite.set(null);
    this.motifRejet.set('');
  }

  openDeleteModal(actualite: ActualiteAdmin): void {
    this.selectedActualite.set(actualite);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.selectedActualite.set(null);
  }

  validerActualite(actualite: ActualiteAdmin): void {
    if (actualite.statut !== 'SOUMIS') {
      this.notificationService.warning('Seules les actualitÃ©s soumises peuvent Ãªtre validÃ©es');
      return;
    }

    // RÃ©cupÃ©rer la configuration pour vÃ©rifier le dÃ©lai de validitÃ© des actualitÃ©s
    this.configurationService.getConfiguration().subscribe({
      next: (config) => {
        if (config.delaiValiditeActualite && config.delaiValiditeActualite > 0) {
          // Calculer automatiquement la date de validitÃ© basÃ©e sur le dÃ©lai configurÃ©
          const dateValiditeAuto = this.calculateDateValidite(config.delaiValiditeActualite);
          this.validateActualiteDirectly(actualite, dateValiditeAuto);
        } else {
          // Afficher le modal pour permettre Ã  l'utilisateur de choisir la date de validitÃ©
          this.selectedActualite.set(actualite);
          this.dateValidite.set('');
          this.showValidationModal.set(true);
        }
      },
      error: (error) => {
        // En cas d'erreur, afficher le modal par dÃ©faut
        this.selectedActualite.set(actualite);
        this.dateValidite.set('');
        this.showValidationModal.set(true);
      }
    });
  }

  private calculateDateValidite(delaiJours: number): string {
    const today = new Date();
    const dateValidite = new Date(today);
    const delaiJoursNum = Number(delaiJours); // Assurer la conversion en nombre
    
    dateValidite.setDate(dateValidite.getDate() + delaiJoursNum);
    
    // Formater la date en YYYY-MM-DD
    const year = dateValidite.getFullYear();
    const month = String(dateValidite.getMonth() + 1).padStart(2, '0');
    const day = String(dateValidite.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

  private validateActualiteDirectly(actualite: ActualiteAdmin, dateValidite: string): void {
    this.isSubmittingValidation.set(true);

    this.actualiteService.valider(actualite.id, dateValidite).subscribe({
      next: () => {
        this.notificationService.success(`ActualitÃ© validÃ©e avec succÃ¨s (date de validitÃ© : ${dateValidite})`);
        this.isSubmittingValidation.set(false);
        this.loadActualites();
      },
      error: (error) => {
        this.notificationService.error(error.error?.message || 'Erreur lors de la validation de l\'actualitÃ©');
        this.isSubmittingValidation.set(false);
      }
    });
  }

  confirmValidation(): void {
    const actualite = this.selectedActualite();
    const dateValiditeValue = this.dateValidite();
    
    if (!actualite || !dateValiditeValue) return;

    this.isSubmittingValidation.set(true);

    this.actualiteService.valider(actualite.id, dateValiditeValue).subscribe({
      next: () => {
        this.notificationService.success('ActualitÃ© validÃ©e avec succÃ¨s');
        this.showValidationModal.set(false);
        this.selectedActualite.set(null);
        this.dateValidite.set('');
        this.isSubmittingValidation.set(false);
        this.loadActualites();
      },
      error: (error) => {
        this.notificationService.error(error.error?.message || 'Erreur lors de la validation de l\'actualitÃ©');
        this.isSubmittingValidation.set(false);
      }
    });
  }

  cancelValidation(): void {
    this.showValidationModal.set(false);
    this.selectedActualite.set(null);
    this.dateValidite.set('');
  }

  confirmRejet(): void {
    const actualite = this.selectedActualite();
    if (!actualite) return;

    if (!this.motifRejet().trim()) {
      this.notificationService.warning('Le motif du rejet est obligatoire');
      return;
    }

    this.isSubmittingRejet.set(true);

    this.actualiteService.rejeter(actualite.id, { motifRejet: this.motifRejet() }).subscribe({
      next: () => {
        this.notificationService.success('ActualitÃ© rejetÃ©e avec succÃ¨s');
        this.closeRejetModal();
        this.loadActualites();
        this.isSubmittingRejet.set(false);
      },
      error: (error) => {
        this.notificationService.error(error.error?.message || 'Erreur lors du rejet de l\'actualitÃ©');
        this.isSubmittingRejet.set(false);
      }
    });
  }

  archiverActualite(actualite: ActualiteAdmin): void {
    if (actualite.statut !== 'PUBLIE') {
      this.notificationService.warning('Seules les actualitÃ©s publiÃ©es peuvent Ãªtre archivÃ©es');
      return;
    }

    if (!confirm(`Voulez-vous vraiment archiver l'actualitÃ© "${actualite.titre}" ?`)) {
      return;
    }

    this.actualiteService.archiver(actualite.id).subscribe({
      next: () => {
        this.notificationService.success('ActualitÃ© archivÃ©e avec succÃ¨s');
        this.loadActualites();
      },
      error: (error) => {
        this.notificationService.error(error.error?.message || 'Erreur lors de l\'archivage de l\'actualitÃ©');
      }
    });
  }

  confirmDelete(): void {
    const actualite = this.selectedActualite();
    if (!actualite) return;

    this.actualiteService.supprimer(actualite.id).subscribe({
      next: () => {
        this.notificationService.success('ActualitÃ© supprimÃ©e avec succÃ¨s');
        this.closeDeleteModal();
        this.loadActualites();
      },
      error: (error) => {
        this.notificationService.error(error.error?.message || 'Erreur lors de la suppression de l\'actualitÃ©');
      }
    });
  }

  getStatutBadgeClass(statut: StatutActualite): string {
    switch (statut) {
      case 'SOUMIS':
        return 'bg-blue-100 text-blue-600';
      case 'PUBLIE':
        return 'bg-success/10 text-success';
      case 'REJETE':
        return 'bg-danger/10 text-danger';
      case 'ARCHIVE':
        return 'bg-slate-200 text-slate-500';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  }

  canValider(actualite: ActualiteAdmin): boolean {
    return actualite.statut === 'SOUMIS';
  }

  canRejeter(actualite: ActualiteAdmin): boolean {
    return actualite.statut === 'SOUMIS';
  }

  canArchiver(actualite: ActualiteAdmin): boolean {
    return actualite.statut === 'PUBLIE';
  }

  canModifier(actualite: ActualiteAdmin): boolean {
    // Seules les actualitÃ©s de l'admin (mutuelleId null) soumises peuvent Ãªtre modifiÃ©es
    return actualite.mutuelleId === null && actualite.statut === 'SOUMIS';
  }

  getTodayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  isActualiteExpiree(actualite: ActualiteAdmin): boolean {
    if (actualite.statut !== 'PUBLIE' || !actualite.dateValidite) {
      return false;
    }
    const dateValidite = new Date(actualite.dateValidite);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dateValidite.setHours(0, 0, 0, 0);
    return dateValidite < today;
  }

  getValiditeStatus(actualite: ActualiteAdmin): { label: string; class: string; icon: string } | null {
    if (actualite.statut !== 'PUBLIE' || !actualite.dateValidite) {
      return null;
    }
    const isExpired = this.isActualiteExpiree(actualite);
    if (isExpired) {
      return {
        label: 'ExpirÃ©e',
        class: 'bg-red-50 text-red-700 ring-1 ring-red-600/20',
        icon: 'calendar-x'
      };
    }
    return {
      label: 'En cours',
      class: 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20',
      icon: 'calendar-check'
    };
  }

  canModifierDateValidite(actualite: ActualiteAdmin): boolean {
    return actualite.statut === 'PUBLIE';
  }

  ouvrirModifierDateModal(actualite: ActualiteAdmin): void {
    this.selectedActualite.set(actualite);
    this.nouvelleDateValidite.set(actualite.dateValidite || '');
    this.showModifierDateModal.set(true);
  }

  fermerModifierDateModal(): void {
    this.showModifierDateModal.set(false);
    this.selectedActualite.set(null);
    this.nouvelleDateValidite.set('');
    this.isSubmittingDateValidite.set(false);
  }

  confirmerModifierDateValidite(): void {
    const actualite = this.selectedActualite();
    const nouvelleDateValue = this.nouvelleDateValidite();
    
    if (!actualite || !nouvelleDateValue) return;

    this.isSubmittingDateValidite.set(true);

    this.actualiteService.modifierDateValidite(actualite.id, nouvelleDateValue).subscribe({
      next: () => {
        this.notificationService.success('Date de validitÃ© modifiÃ©e avec succÃ¨s');
        this.fermerModifierDateModal();
        this.loadActualites();
      },
      error: (error) => {
        this.notificationService.error(error.error?.message || 'Erreur lors de la modification de la date de validitÃ©');
        this.isSubmittingDateValidite.set(false);
      }
    });
  }

  getOrganisationName(actualite: ActualiteAdmin): string {
    const type = this.selectedType();
    
    switch (type) {
      case 'MUTUELLE':
        return actualite.mutuelleNom || '-';
      case 'FEDERATION':
        return actualite.federationNom || '-';
      case 'UNION':
        return actualite.unionNom || '-';
      case 'STRUCTURE_APPUI':
        return actualite.structureAppuiNom || '-';
      case 'ADMIN':
      default:
        return actualite.mutuelleNom || '-';
    }
  }

  getOrganisationColumnLabel(): string {
    const type = this.selectedType();

    switch (type) {
      case 'MUTUELLE':
        return 'Mutuelle';
      case 'FEDERATION':
        return 'FÃ©dÃ©ration';
      case 'UNION':
        return 'Union';
      case 'STRUCTURE_APPUI':
        return 'Structure d\'appui';
      case 'ADMIN':
      default:
        return 'Mutuelle';
    }
  }
}

