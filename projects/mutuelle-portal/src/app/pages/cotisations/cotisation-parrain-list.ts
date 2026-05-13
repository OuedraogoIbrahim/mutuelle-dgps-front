import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { CotisationService, ParrainAPIService, AdherentAPIService, PersonneAChargeService } from '@mutuelle/core';
import type { Cotisation, Parrain, AdherentAPI, PersonneACharge } from '@mutuelle/core';

@Component({
    selector: 'app-cotisation-parrain-list',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './cotisation-parrain-list.html'
})
export class CotisationParrainList implements OnInit, AfterViewInit {
    private cotisationService = inject(CotisationService);
    private parrainService = inject(ParrainAPIService);
    private adherentService = inject(AdherentAPIService);
    private personneAChargeService = inject(PersonneAChargeService);

    // Signaux pour gÃ©rer l'Ã©tat
    cotisations = signal<Cotisation[]>([]);
    parrains = signal<Parrain[]>([]);
    adherents = signal<AdherentAPI[]>([]);
    personnesACharge = signal<PersonneACharge[]>([]);
    isLoading = signal(false);
    errorMessage = signal<string | null>(null);

    // Filtres
    filterAnnee = signal<number | null>(null);
    filterParrainId = signal('');
    filterAdherentId = signal('');
    filterPersonneAChargeId = signal('');

    // Signaux de recherche pour les selects
    searchParrain = signal('');
    searchAdherent = signal('');
    searchPersonneACharge = signal('');
    showParrainDropdown = signal(false);
    showAdherentDropdown = signal(false);
    showPersonneAChargeDropdown = signal(false);

    // Modals
    showDetailsModal = signal(false);
    showDeleteModal = signal(false);
    selectedCotisation = signal<Cotisation | null>(null);

    // Pagination
    currentPage = signal(0);
    pageSize = signal(20);
    totalPages = signal(0);
    totalElements = signal(0);

    // AnnÃ©es disponibles
    annees = signal<number[]>([]);

    ngOnInit(): void {
        this.initializeAnnees();
        this.loadParrains();
        this.loadAdherents();
        this.loadPersonnesACharge();
        this.loadCotisations();
    }

    ngAfterViewInit(): void {
        setTimeout(() => createIcons({ icons }), 100);
    }

    initializeAnnees(): void {
        const currentYear = new Date().getFullYear();
        const years: number[] = [];
        for (let i = currentYear - 5; i <= currentYear + 1; i++) {
            years.push(i);
        }
        this.annees.set(years.reverse());
    }

    loadParrains(): void {
        this.parrainService.getParrains(0, 1000, 'nom,asc').subscribe({
            next: (response) => {
                const parrains = response.content || [];
                this.parrains.set(parrains);
            },
            error: (error: any) => {
            }
        });
    }

    loadAdherents(): void {
        this.adherentService.getAdherents(0, 1000, 'nom,asc').subscribe({
            next: (response: any) => {
                this.adherents.set(response.content);
            },
            error: (error: any) => {
            }
        });
    }

    loadPersonnesACharge(): void {
        this.personneAChargeService.getPersonnesACharge(0, 1000, 'nom,asc').subscribe({
            next: (response: any) => {
                this.personnesACharge.set(response.content);
            },
            error: (error: any) => {
            }
        });
    }

    loadCotisations(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        // Appel avec avecParrain=true pour rÃ©cupÃ©rer uniquement les cotisations parrains
        this.cotisationService
            .getCotisations(
                this.currentPage(),
                this.pageSize(),
                'datePaiement,desc',
                this.filterAnnee() || undefined,
                undefined, // statut - pas de filtre statut pour les parrains
                this.filterAdherentId() || undefined,
                true, // avecParrain=true pour filtrer les cotisations parrains
                this.filterPersonneAChargeId() || undefined,
                this.filterParrainId() || undefined
            )
            .subscribe({
                next: (response) => {
                    this.cotisations.set(response.content || []);
                    this.totalPages.set(response.page?.totalPages || 0);
                    this.totalElements.set(response.page?.totalElements || 0);
                    this.isLoading.set(false);

                    setTimeout(() => createIcons({ icons }), 100);
                },
                error: (error: any) => {
                    this.errorMessage.set(
                        error.error?.message ||
                            `Erreur ${error.status || 'inconnue'} lors du chargement des cotisations`
                    );
                    this.cotisations.set([]);
                    this.isLoading.set(false);
                }
            });
    }

    applyFilters(): void {
        this.currentPage.set(0);
        this.loadCotisations();
    }

    resetFilters(): void {
        this.filterAnnee.set(null);
        this.filterParrainId.set('');
        this.filterAdherentId.set('');
        this.filterPersonneAChargeId.set('');
        this.applyFilters();
    }

    onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadCotisations();
    }

    viewDetails(cotisation: Cotisation): void {
        this.selectedCotisation.set(cotisation);
        this.showDetailsModal.set(true);
    }

    closeDetailsModal(): void {
        this.showDetailsModal.set(false);
        this.selectedCotisation.set(null);
    }

    confirmDelete(cotisation: Cotisation): void {
        this.selectedCotisation.set(cotisation);
        this.showDeleteModal.set(true);
    }

    deleteCotisation(): void {
        const cotisation = this.selectedCotisation();
        if (!cotisation) return;

        this.cotisationService.deleteCotisation(cotisation.id).subscribe({
            next: () => {
                this.showDeleteModal.set(false);
                this.selectedCotisation.set(null);
                this.loadCotisations();
            },
            error: (err: any) => {
                this.errorMessage.set('Erreur lors de la suppression');
                this.showDeleteModal.set(false);
            }
        });
    }

    getStatutBadgeClass(statut: string): string {
        const classes: { [key: string]: string } = {
            'ACTIVE': 'bg-green-100 text-green-700',
            'EN_ATTENTE': 'bg-yellow-100 text-yellow-700',
            'EXPIREE': 'bg-red-100 text-red-700',
            'SUSPENDUE': 'bg-gray-100 text-gray-700'
        };
        return classes[statut] || 'bg-gray-100 text-gray-700';
    }

    formatDate(date: any): string {
        if (!date) return 'â€”';
        return new Date(date).toLocaleDateString('fr-FR');
    }

    formatCurrency(amount: number): string {
        return new Intl.NumberFormat('fr-FR', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount) + ' XOF';
    }

    // Filtrage pour les selects saisissables
    get filteredParrains(): Parrain[] {
        const search = this.searchParrain().toLowerCase();
        if (!search) return this.parrains();
        return this.parrains().filter(p => 
            p.nom?.toLowerCase().includes(search) ||
            p.matricule?.toLowerCase().includes(search)
        );
    }

    get filteredAdherents(): AdherentAPI[] {
        const search = this.searchAdherent().toLowerCase();
        if (!search) return this.adherents();
        return this.adherents().filter(a => 
            a.nom?.toLowerCase().includes(search) ||
            a.prenom?.toLowerCase().includes(search) ||
            a.matricule?.toLowerCase().includes(search)
        );
    }

    get filteredPersonnesACharge(): PersonneACharge[] {
        const search = this.searchPersonneACharge().toLowerCase();
        if (!search) return this.personnesACharge();
        return this.personnesACharge().filter(p => 
            p.nom?.toLowerCase().includes(search) ||
            p.prenom?.toLowerCase().includes(search)
        );
    }

    selectParrain(parrain: Parrain): void {
        this.filterParrainId.set(String(parrain.id));
        this.showParrainDropdown.set(false);
        this.searchParrain.set('');
        setTimeout(() => createIcons({ icons }), 50);
    }

    selectAdherent(adherent: AdherentAPI): void {
        this.filterAdherentId.set(String(adherent.id));
        this.showAdherentDropdown.set(false);
        this.searchAdherent.set('');
        setTimeout(() => createIcons({ icons }), 50);
    }

    selectPersonneACharge(pac: PersonneACharge): void {
        this.filterPersonneAChargeId.set(String(pac.id));
        this.showPersonneAChargeDropdown.set(false);
        this.searchPersonneACharge.set('');
        setTimeout(() => createIcons({ icons }), 50);
    }

    toggleParrainDropdown(): void {
        this.showParrainDropdown.set(!this.showParrainDropdown());
        if (this.showParrainDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-parrain-filter');
                input?.focus();
                createIcons({ icons });
            }, 100);
        }
    }

    toggleAdherentDropdown(): void {
        this.showAdherentDropdown.set(!this.showAdherentDropdown());
        if (this.showAdherentDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-adherent-filter');
                input?.focus();
                createIcons({ icons });
            }, 100);
        }
    }

    togglePersonneAChargeDropdown(): void {
        this.showPersonneAChargeDropdown.set(!this.showPersonneAChargeDropdown());
        if (this.showPersonneAChargeDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-pac-filter');
                input?.focus();
                createIcons({ icons });
            }, 100);
        }
    }

    clearParrain(): void {
        this.filterParrainId.set('');
        this.searchParrain.set('');
    }

    clearAdherent(): void {
        this.filterAdherentId.set('');
        this.searchAdherent.set('');
    }

    clearPersonneACharge(): void {
        this.filterPersonneAChargeId.set('');
        this.searchPersonneACharge.set('');
    }

    getSelectedParrain(): Parrain | undefined {
        const id = this.filterParrainId();
        if (!id) return undefined;
        return this.parrains().find(p => String(p.id) === id);
    }

    getSelectedAdherent(): AdherentAPI | undefined {
        const id = this.filterAdherentId();
        if (!id) return undefined;
        return this.adherents().find(a => String(a.id) === id);
    }

    getSelectedPersonneACharge(): PersonneACharge | undefined {
        const id = this.filterPersonneAChargeId();
        if (!id) return undefined;
        return this.personnesACharge().find(p => String(p.id) === id);
    }
}

