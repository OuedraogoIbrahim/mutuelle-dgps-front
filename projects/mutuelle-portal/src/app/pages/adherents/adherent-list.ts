import { Component, inject, OnInit, AfterViewInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AdherentAPIService, AdherentAPI, LocaliteAPIService } from '@mutuelle/core';
import { Localite } from 'projects/core/src/lib/models/localite.model';
import { NotificationService, ModalComponent } from 'ui-kit';
import { createIcons, icons } from 'lucide';
import { CarteService } from '../../services/carte.service';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-adherent-list',
    standalone: true,
    imports: [CommonModule, RouterModule, ModalComponent, FormsModule],
    templateUrl: './adherent-list.html'
})
export class AdherentList implements OnInit, AfterViewInit {
    private adherentService = inject(AdherentAPIService);
    private localiteService = inject(LocaliteAPIService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);
    private carteService = inject(CarteService);

    // Signaux pour gérer l'état
    adherents = signal<AdherentAPI[]>([]);
    localites = signal<Localite[]>([]);
    isLoading = signal(false);
    errorMessage = signal<string | null>(null);

    // Pagination
    currentPage = signal(0);
    pageSize = signal(10);
    totalPages = signal(0);
    totalElements = signal(0);

    // Filtres de recherche
    searchMatricule = signal<string>('');
    searchNom = signal<string>('');
    searchPrenom = signal<string>('');
    searchDateAdhesion = signal<string>('');
    searchLocaliteId = signal<string>('');
    searchStatutCotisante = signal<string>('');

    // Modals
    showDeleteModal = signal(false);
    showDetailsModal = signal(false);
    itemToDelete = signal<string | null>(null);
    selectedAdherent = signal<AdherentAPI | null>(null);

    ngOnInit(): void {
        this.loadLocalites();
        this.loadAdherents();
    }

    ngAfterViewInit(): void {
        createIcons({ icons });
    }

    /**
     * Charge la liste des localités
     */
    loadLocalites(): void {
        this.localiteService.getLocalites(0, 1000).subscribe({
            next: (response) => {
                this.localites.set(response.content);
            },
            error: (error) => {
            }
        });
    }

    /**
     * Navigue vers le formulaire de création de personne à charge avec l'adhérent pré-sélectionné
     */
    navigateToAddBeneficiaire(adherent: AdherentAPI): void {
        this.closeDetailsModal();
        this.router.navigate(['/personnes-a-charge/new'], {
            queryParams: { adherentId: adherent.id }
        });
    }

    /**
     * Navigue vers la liste des personnes à charge filtrée par adhérent
     */
    navigateToListBeneficiaires(adherent: AdherentAPI): void {
        this.closeDetailsModal();
        this.router.navigate(['/personnes-a-charge'], {
            queryParams: { adherentId: adherent.id }
        });
    }

    /**
     * Charge la liste des adhérents avec pagination
     */
    loadAdherents(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        this.adherentService
            .getAdherents(
                this.currentPage(), 
                this.pageSize(), 
                'createdAt,desc',
                this.searchMatricule() || undefined,
                this.searchNom() || undefined,
                this.searchPrenom() || undefined,
                this.searchDateAdhesion() || undefined,
                this.searchLocaliteId() || undefined,
                this.searchStatutCotisante() || undefined
            )
            .subscribe({
                next: (response) => {
                    this.adherents.set(response.content);
                    this.totalPages.set(response.page.totalPages);
                    this.totalElements.set(response.page.totalElements);
                    this.isLoading.set(false);

                    // Ré-initialiser les icônes après le chargement des données
                    setTimeout(() => createIcons({ icons }), 100);
                },
                error: (error) => {
                    this.errorMessage.set(
                        error.error?.message ||
                            'Erreur lors du chargement des adhérents'
                    );
                    this.isLoading.set(false);
                    this.notificationService.error(
                        'Erreur lors du chargement des adhérents'
                    );
                },
            });
    }

    /**
     * Change de page
     */
    changePage(page: number): void {
        this.currentPage.set(page);
        this.loadAdherents();
    }

    /**
     * Page précédente
     */
    previousPage(): void {
        if (this.currentPage() > 0) {
            this.changePage(this.currentPage() - 1);
        }
    }

    /**
     * Page suivante
     */
    nextPage(): void {
        if (this.currentPage() < this.totalPages() - 1) {
            this.changePage(this.currentPage() + 1);
        }
    }

    /**
     * Navigue vers le formulaire de création
     */
    openAddForm(): void {
        this.router.navigate(['/adherents/new']);
    }

    /**
     * Édite un adhérent
     */
    edit(adherent: AdherentAPI): void {
        this.router.navigate(['/adherents', adherent.id]);
    }

    /**
     * Affiche les détails d'un adhérent
     */
    viewDetails(adherent: AdherentAPI): void {
        this.selectedAdherent.set(adherent);
        this.showDetailsModal.set(true);
    }

    closeDetailsModal(): void {
        this.showDetailsModal.set(false);
        this.selectedAdherent.set(null);
    }

    /**
     * Construit l'URL complète de la photo en concaténant avec l'URL de base
     */
    getPhotoUrl(photoUrl: string | null | undefined): string | null {
        if (!photoUrl) return null;
        
        // Si l'URL est déjà complète (commence par http), la retourner telle quelle
        if (photoUrl.startsWith('http')) {
            return photoUrl;
        }
        
        // Sinon, concaténer avec l'URL de base sans /api/v1
        const baseUrl = environment.apiUrl.replace('/api/v1', '');
        return `${baseUrl}${photoUrl.startsWith('/') ? '' : '/'}${photoUrl}`;
    }

    /**
     * Effectue la recherche avec les filtres
     */
    onSearch(): void {
        this.currentPage.set(0); // Réinitialiser à la première page
        this.loadAdherents();
    }

    /**
     * Réinitialise tous les filtres
     */
    onResetFilters(): void {
        this.searchMatricule.set('');
        this.searchNom.set('');
        this.searchPrenom.set('');
        this.searchDateAdhesion.set('');
        this.searchLocaliteId.set('');
        this.searchStatutCotisante.set('');
        this.currentPage.set(0);
        this.loadAdherents();
    }

    payerCotisation(adherent: AdherentAPI): void {
        this.closeDetailsModal();
        this.router.navigate(['/cotisations/new'], {
            queryParams: { 
                beneficiaireId: adherent.id,
                type: 'adherent'
            }
        });
    }

    /**
     * Bascule le statut d'un adhérent
     */
    toggleStatus(adherent: AdherentAPI): void {
        this.adherentService.toggleStatut(adherent.id).subscribe({
            next: () => {
                this.notificationService.success(
                    `Statut de l'adhérent modifié avec succès`
                );
                this.loadAdherents();
            },
            error: (error) => {
                const errorMessage =
                    error.error?.message || 'Erreur lors du changement de statut';
                this.notificationService.error(errorMessage);
            },
        });
    }

    /**
     * Génère la carte d'un adhérent
     */
    generateCard(adherent: AdherentAPI): void {
        this.notificationService.info('Génération de la carte en cours...');
        
        this.carteService.generateCard(adherent.id, 'adherent').subscribe({
            next: (blob) => {
                const filename = `carte_adherent_${adherent.matricule || adherent.id}.pdf`;
                this.carteService.downloadPdf(blob, filename);
                this.notificationService.success('Carte générée avec succès');
            },
            error: (error) => {
                const errorMessage = error.error?.message || 'Erreur lors de la génération de la carte';
                this.notificationService.error(errorMessage);
            },
        });
    }

    /**
     * Prépare la suppression d'un adhérent
     */
    remove(id: string): void {
        this.itemToDelete.set(id);
        this.showDeleteModal.set(true);
    }

    /**
     * Confirme la suppression
     */
    confirmDelete(): void {
        const id = this.itemToDelete();
        if (!id) return;

        this.adherentService.deleteAdherent(id).subscribe({
            next: () => {
                this.notificationService.success('Adhérent supprimé avec succès');
                this.showDeleteModal.set(false);
                this.itemToDelete.set(null);
                this.loadAdherents();
            },
            error: (error) => {
                const errorMessage =
                    error.error?.message || 'Erreur lors de la suppression';
                this.notificationService.error(errorMessage);
                this.showDeleteModal.set(false);
                this.itemToDelete.set(null);
            },
        });
    }

    /**
     * Annule la suppression
     */
    cancelDelete(): void {
        this.showDeleteModal.set(false);
        this.itemToDelete.set(null);
    }

    /**
     * Formate le statut pour l'affichage
     */
    getStatusClass(statut: string): string {
        switch (statut) {
            case 'ACTIF':
                return 'bg-green-100 text-green-800';
            case 'INACTIF':
                return 'bg-gray-100 text-gray-800';
            case 'SUSPENDU':
                return 'bg-orange-100 text-orange-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }

    /**
     * Formate le statut cotisante pour l'affichage
     */
    getStatusCotisanteClass(statutCotisante: string | undefined): string {
        switch (statutCotisante) {
            case 'à jour':
                return 'bg-green-100 text-green-800';
            case 'non à jour':
                return 'bg-orange-100 text-orange-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }
}
