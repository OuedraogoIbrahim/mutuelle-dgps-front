import { Component, OnInit, AfterViewInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { PersonneAChargeService, PersonneACharge, AdherentAPIService, AdherentAPI } from '@mutuelle/core';
import { NotificationService, ModalComponent } from 'ui-kit';
import { createIcons, icons } from 'lucide';
import { CarteService } from '../../services/carte.service';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-beneficiaire-list',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, ModalComponent],
    templateUrl: './beneficiaire-list.html'
})
export class BeneficiaireList implements OnInit, AfterViewInit {
    private personneService = inject(PersonneAChargeService);
    private adherentService = inject(AdherentAPIService);
    private notificationService = inject(NotificationService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private carteService = inject(CarteService);

    // Signaux pour gérer l'état
    personnes = signal<PersonneACharge[]>([]);
    adherents = signal<AdherentAPI[]>([]);
    isLoading = signal(false);
    errorMessage = signal<string | null>(null);

    // Filtres
    filterAdherentId = signal('');
    filterNom = signal('');
    filterPrenom = signal('');
    filterStatut = signal('');
    
    // Pour le select searchable d'adhérent
    searchAdherent = signal('');
    showAdherentDropdown = signal(false);
    
    selectedAdherent = computed<AdherentAPI | null>(() =>
        this.adherents().find((adh) => adh.id === this.filterAdherentId()) ?? null
    );
    
    filteredAdherents = computed(() => {
        const search = this.searchAdherent().toLowerCase();
        return this.adherents().filter((adh) =>
            search === '' || 
            adh.nom.toLowerCase().includes(search) || 
            adh.prenom.toLowerCase().includes(search) ||
            adh.matricule.toLowerCase().includes(search)
        );
    });

    // Modals
    showDetailsModal = signal(false);
    showDeleteModal = signal(false);
    selectedPersonne = signal<PersonneACharge | null>(null);

    // Pagination
    currentPage = signal(0);
    pageSize = signal(10);
    totalPages = signal(0);
    totalElements = signal(0);

    // Stats
    totalCotisations = signal(0);
    totalDependants = signal(0);

    ngOnInit(): void {
        // Lire le query param adherentId pour filtrer automatiquement
        this.route.queryParams.subscribe(params => {
            const adherentId = params['adherentId'];
            if (adherentId) {
                this.filterAdherentId.set(adherentId);
            }
        });
        
        this.loadAdherents();
        this.loadPersonnes();
    }

    ngAfterViewInit(): void {
        createIcons({ icons });
    }

    loadAdherents(): void {
        this.adherentService.getAdherents(0, 1000, 'nom,asc').subscribe({
            next: (response) => {
                this.adherents.set(response.content);
            },
            error: (error) => {
            }
        });
    }

    loadPersonnes(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        this.personneService
            .getPersonnesACharge(
                this.currentPage(),
                this.pageSize(),
                'createdAt,desc',
                this.filterAdherentId() || undefined,
                this.filterStatut() || undefined,
                this.filterNom() || undefined,
                this.filterPrenom() || undefined
            )
            .subscribe({
                next: (response) => {
                    this.personnes.set(response.content);
                    this.totalPages.set(response.page.totalPages);
                    this.totalElements.set(response.page.totalElements);
                    this.totalDependants.set(response.page.totalElements);
                    this.isLoading.set(false);

                    setTimeout(() => createIcons({ icons }), 100);
                },
                error: (error) => {
                    this.errorMessage.set(
                        error.error?.message ||
                            'Erreur lors du chargement des personnes à charge'
                    );
                    this.isLoading.set(false);
                    this.notificationService.error(
                        'Erreur lors du chargement des personnes à charge'
                    );
                },
            });
    }

    searchPersonnes(): void {
        this.currentPage.set(0); // Retour à la première page
        this.loadPersonnes();
    }

    resetFilters(): void {
        this.filterAdherentId.set('');
        this.filterNom.set('');
        this.filterPrenom.set('');
        this.filterStatut.set('');
        this.currentPage.set(0);
        this.loadPersonnes();
    }

    previousPage(): void {
        if (this.currentPage() > 0) {
            this.currentPage.set(this.currentPage() - 1);
            this.loadPersonnes();
        }
    }

    nextPage(): void {
        if (this.currentPage() < this.totalPages() - 1) {
            this.currentPage.set(this.currentPage() + 1);
            this.loadPersonnes();
        }
    }

    showDetails(personne: PersonneACharge): void {
        this.selectedPersonne.set(personne);
        this.showDetailsModal.set(true);
    }

    closeDetailsModal(): void {
        this.showDetailsModal.set(false);
        this.selectedPersonne.set(null);
    }

    getPhotoUrl(photoUrl: string | null | undefined): string | null {
        if (!photoUrl) return null;
        if (photoUrl.startsWith('http')) return photoUrl;
        const baseUrl = environment.apiUrl.replace('/api/v1', '');
        return `${baseUrl}${photoUrl.startsWith('/') ? '' : '/'}${photoUrl}`;
    }

    selectAdherent(adherent: AdherentAPI): void {
        this.filterAdherentId.set(adherent.id);
        this.showAdherentDropdown.set(false);
        this.searchAdherent.set('');
        this.currentPage.set(0);
        this.loadPersonnes();
    }

    clearAdherent(): void {
        this.filterAdherentId.set('');
        this.searchAdherent.set('');
        this.currentPage.set(0);
        this.loadPersonnes();
    }

    toggleAdherentDropdown(): void {
        this.showAdherentDropdown.set(!this.showAdherentDropdown());
        if (!this.showAdherentDropdown()) {
            this.searchAdherent.set('');
        }
    }

    payerCotisation(personne: PersonneACharge): void {
        this.closeDetailsModal();
        this.router.navigate(['/cotisations/new'], {
            queryParams: { 
                beneficiaireId: personne.id,
                type: 'personne'
            }
        });
    }

    /**
     * Génère la carte d'une personne à charge
     */
    generateCard(personne: PersonneACharge): void {
        this.notificationService.info('Génération de la carte en cours...');
        
        this.carteService.generateCard(personne.id, 'personne_a_charge').subscribe({
            next: (blob) => {
                const filename = `carte_beneficiaire_${personne.nom}_${personne.prenom}.pdf`;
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
     * Traduit la situation matrimoniale en accord avec le genre (sexe)
     */
    getSituationMatrimonialeLabel(situation: string | undefined, sexe: string | undefined): string {
        if (!situation) return '—';
        
        const isFeminin = sexe === 'FEMME' || sexe === 'F';
        
        switch(situation) {
            case 'MARIE':
                return isFeminin ? 'Mariée' : 'Marié';
            case 'DIVORCE':
                return isFeminin ? 'Divorcée' : 'Divorcé';
            case 'VEUF':
                return isFeminin ? 'Veuve' : 'Veuf';
            case 'CELIBATAIRE':
                return 'Célibataire';
            default:
                return situation;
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

    deletePersonne(personne: PersonneACharge): void {
        this.selectedPersonne.set(personne);
        this.showDeleteModal.set(true);
    }

    confirmDelete(): void {
        const personne = this.selectedPersonne();
        if (!personne) return;

        this.personneService.deletePersonneACharge(personne.id).subscribe({
            next: () => {
                this.notificationService.success('Personne à charge supprimée avec succès');
                this.showDeleteModal.set(false);
                this.selectedPersonne.set(null);
                this.loadPersonnes();
            },
            error: (err) => {
                this.notificationService.error('Erreur lors de la suppression');
                this.showDeleteModal.set(false);
            }
        });
    }

    cancelDelete(): void {
        this.showDeleteModal.set(false);
        this.selectedPersonne.set(null);
    }
}
