import { Component, inject, OnInit, AfterViewInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { 
    ParrainAPIService, 
    Parrain, 
    AdherentAPIService,
    PersonneAChargeService,
    Adherent as AdherentAPI,
    PersonneACharge,
    FilleulType,
    PagedAdherentsResponse,
    PagedPersonnesAChargeResponse
} from '@mutuelle/core';
import { NotificationService, ModalComponent } from 'ui-kit';
import { createIcons, icons } from 'lucide';

// Interface pour représenter un filleul potentiel (adhérent ou personne à charge)
interface FilleulCandidate {
    id: string;
    type: FilleulType;
    nom: string;
    prenom?: string;
    matricule: string;
    telephone: string;
    hasParrain: boolean; // Indique si le filleul a déjà un parrain
    parrainNom?: string; // Nom du parrain existant
}

@Component({
    selector: 'app-parrain-list',
    standalone: true,
    imports: [CommonModule, RouterModule, ModalComponent, FormsModule],
    templateUrl: './parrain-list.html'
})
export class ParrainList implements OnInit, AfterViewInit {
    protected Math = Math;
    private parrainService = inject(ParrainAPIService);
    private adherentService = inject(AdherentAPIService);
    private personneAChargeService = inject(PersonneAChargeService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    // Signaux pour gérer l'état
    parrains = signal<Parrain[]>([]);
    isLoading = signal(false);
    errorMessage = signal<string | null>(null);

    // Pagination
    currentPage = signal(0);
    pageSize = signal(10);
    totalPages = signal(0);
    totalElements = signal(0);

    // Modals
    showDeleteModal = false;  // Two-way binding pour [(isOpen)]
    showDetailsModal = signal(false);
    itemToDelete = signal<string | null>(null);
    selectedParrain = signal<Parrain | null>(null);

    // Modal d'ajout de filleuls
    showAddFilleulModal = signal(false);
    parrainForFilleul = signal<Parrain | null>(null);
    filleulCandidates = signal<FilleulCandidate[]>([]);
    isLoadingFilleuls = signal(false);
    selectedFilleulId = signal<string>('');
    searchTerm = signal<string>('');

    ngOnInit(): void {
        this.loadParrains();
    }

    ngAfterViewInit(): void {
        createIcons({ icons });
    }

    /**
     * Charge la liste des parrains avec pagination
     */
    loadParrains(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        this.parrainService
            .getParrains(this.currentPage(), this.pageSize(), 'createdAt,desc')
            .subscribe({
                next: (response) => {
                    this.parrains.set(response.content);
                    this.totalPages.set(response.page.totalPages);
                    this.totalElements.set(response.page.totalElements);
                    this.isLoading.set(false);

                    // Ré-initialiser les icônes après le chargement des données
                    setTimeout(() => createIcons({ icons }), 100);
                },
                error: (error) => {
                    this.errorMessage.set(
                        error.error?.message ||
                            'Erreur lors du chargement des parrains'
                    );
                    this.isLoading.set(false);
                    this.notificationService.error(
                        'Erreur lors du chargement des parrains'
                    );
                },
            });
    }

    /**
     * Change de page
     */
    changePage(page: number): void {
        this.currentPage.set(page);
        this.loadParrains();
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
        this.router.navigate(['/parrains/new']);
    }

    /**
     * Édite un parrain
     */
    edit(parrain: Parrain): void {
        this.router.navigate(['/parrains', parrain.id, 'edit']);
    }

    /**
     * Affiche les détails d'un parrain (navigation vers la page de détails)
     */
    viewDetails(parrain: Parrain): void {
        this.router.navigate(['/parrains', parrain.id]);
    }

    closeDetailsModal(): void {
        this.showDetailsModal.set(false);
        this.selectedParrain.set(null);
    }

    /**
     * Prépare la suppression d'un parrain
     */
    confirmDelete(id: string): void {
        this.itemToDelete.set(id);
        this.showDeleteModal = true;  // Two-way binding
    }

    /**
     * Annule la suppression
     */
    cancelDelete(): void {
        this.showDeleteModal = false;  // Two-way binding
        this.itemToDelete.set(null);
    }

    /**
     * Supprime le parrain
     */
    deleteParrain(): void {
        const id = this.itemToDelete();
        if (!id) return;

        this.parrainService.deleteParrain(id).subscribe({
            next: () => {
                this.notificationService.success('Parrain supprimé avec succès');
                this.loadParrains();
                this.cancelDelete();
            },
            error: (error) => {
                const errorMessage =
                    error.error?.message || 'Erreur lors de la suppression';
                this.notificationService.error(errorMessage);
                this.cancelDelete();
            },
        });
    }

    /**
     * Ouvre le modal pour ajouter un filleul
     */
    openAddFilleulModal(parrain: Parrain): void {
        this.parrainForFilleul.set(parrain);
        this.selectedFilleulId.set('');
        this.searchTerm.set('');
        this.showAddFilleulModal.set(true);
        this.loadFilleulCandidates();
    }

    /**
     * Ferme le modal d'ajout de filleul
     */
    closeAddFilleulModal(): void {
        this.showAddFilleulModal.set(false);
        this.parrainForFilleul.set(null);
        this.filleulCandidates.set([]);
        this.selectedFilleulId.set('');
        this.searchTerm.set('');
    }

    /**
     * Charge les candidats filleuls (tous les adhérents et personnes à charge)
     */
    loadFilleulCandidates(): void {
        this.isLoadingFilleuls.set(true);
        const candidates: FilleulCandidate[] = [];

        // Charger tous les adhérents
        this.adherentService.getAdherents(0, 1000, 'nom,asc').subscribe({
            next: (adherentsResponse: PagedAdherentsResponse) => {
                // Mapper tous les adhérents avec leur statut de parrainage
                const adherentsMapped = adherentsResponse.content
                    .map(adherent => {
                        const mapped = {
                            id: (adherent as any).id,
                            type: 'ADHERENT' as FilleulType,
                            nom: (adherent as any).nom,
                            prenom: (adherent as any).prenom,
                            matricule: (adherent as any).matricule,
                            telephone: (adherent as any).telephone,
                            hasParrain: !!(adherent as any).parrainId,
                            parrainNom: (adherent as any).parrainNom || undefined
                        };
                        
                        return mapped;
                    });

                candidates.push(...adherentsMapped);

                // Charger toutes les personnes à charge
                this.personneAChargeService.getPersonnesACharge(0, 1000, 'nom,asc').subscribe({
                    next: (personnesResponse: PagedPersonnesAChargeResponse) => {
                        
                        const personnesMapped = personnesResponse.content
                            .map(personne => {
                                const mapped = {
                                    id: personne.id,
                                    type: 'PERSONNE_A_CHARGE' as FilleulType,
                                    nom: personne.nom,
                                    prenom: personne.prenom,
                                    matricule: personne.adherentMatricule, // PersonneACharge utilise adherentMatricule
                                    telephone: personne.telephone || '', // telephone est optionnel
                                    hasParrain: !!personne.parrainId,
                                    parrainNom: personne.parrainNom || undefined
                                };
                                
                                return mapped;
                            });

                        candidates.push(...personnesMapped);
                        this.filleulCandidates.set(candidates);
                        
                        this.isLoadingFilleuls.set(false);

                        // Ré-initialiser les icônes
                        setTimeout(() => createIcons({ icons }), 100);
                    },
                    error: (error: any) => {
                        this.filleulCandidates.set(candidates);
                        this.isLoadingFilleuls.set(false);
                    }
                });
            },
            error: (error: any) => {
                this.notificationService.error('Erreur lors du chargement des candidats');
                this.isLoadingFilleuls.set(false);
            }
        });
    }

    /**
     * Filtre les candidats selon le terme de recherche et limite à 10 résultats
     */
    get filteredCandidates(): FilleulCandidate[] {
        const term = this.searchTerm().toLowerCase();
        let filtered = this.filleulCandidates();
        
        if (term) {
            filtered = filtered.filter(candidate => 
                candidate.nom.toLowerCase().includes(term) ||
                candidate.prenom?.toLowerCase().includes(term) ||
                candidate.matricule.toLowerCase().includes(term) ||
                candidate.telephone.includes(term)
            );
        }

        // Limiter à 10 résultats
        return filtered.slice(0, 10);
    }

    /**
     * Ajoute le filleul sélectionné au parrain
     */
    addFilleul(): void {
        const parrainId = this.parrainForFilleul()?.id;
        const filleulId = this.selectedFilleulId();
        
        if (!parrainId || !filleulId) {
            this.notificationService.error('Veuillez sélectionner un filleul');
            return;
        }

        const candidate = this.filleulCandidates().find(c => c.id === filleulId);
        if (!candidate) {
            this.notificationService.error('Filleul non trouvé');
            return;
        }

        if (candidate.hasParrain) {
            this.notificationService.error('Ce filleul a déjà un parrain');
            return;
        }

        this.isLoadingFilleuls.set(true);

        this.parrainService.addFilleul(parrainId, {
            type: candidate.type,
            filleulId: filleulId
        }).subscribe({
            next: () => {
                this.notificationService.success('Filleul ajouté avec succès');
                this.closeAddFilleulModal();
                this.loadParrains(); // Recharger la liste
            },
            error: (error) => {
                const errorMessage = error.error?.message || 'Erreur lors de l\'ajout du filleul';
                this.notificationService.error(errorMessage);
                this.isLoadingFilleuls.set(false);
            }
        });
    }
}
