import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CotisationService, AdherentAPIService, PersonneAChargeService } from '@mutuelle/core';
import type { Cotisation, AdherentAPI, PersonneACharge } from '@mutuelle/core';
import { ModalComponent } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-cotisation-list',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, ModalComponent],
    templateUrl: './cotisation-list.html'
})
export class CotisationList implements OnInit, AfterViewInit {
    private cotisationService = inject(CotisationService);
    private adherentService = inject(AdherentAPIService);
    private personneAChargeService = inject(PersonneAChargeService);

    // Signaux pour gérer l'état
    cotisations = signal<Cotisation[]>([]);
    adherents = signal<AdherentAPI[]>([]);
    personnesACharge = signal<PersonneACharge[]>([]);
    isLoading = signal(false);
    errorMessage = signal<string | null>(null);

    // Filtres
    filterAnnee = signal<number | null>(null);
    filterStatut = signal('');
    filterAdherentId = signal('');
    filterPersonneAChargeId = signal('');

    // Signaux de recherche pour les selects
    searchAdherent = signal('');
    searchPersonneACharge = signal('');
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

    // Années disponibles
    annees = signal<number[]>([]);

    ngOnInit(): void {
        this.initializeAnnees();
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

        this.cotisationService
            .getCotisations(
                this.currentPage(),
                this.pageSize(),
                'annee,desc',
                this.filterAnnee() || undefined,
                this.filterStatut() || undefined,
                this.filterAdherentId() || undefined,
                undefined, // avecParrain
                this.filterPersonneAChargeId() || undefined
            )
            .subscribe({
                next: (response: any) => {
                    this.cotisations.set(response.content);
                    this.totalPages.set(response.page.totalPages);
                    this.totalElements.set(response.page.totalElements);
                    this.isLoading.set(false);

                    setTimeout(() => createIcons({ icons }), 100);
                },
                error: (error: any) => {
                    this.errorMessage.set(
                        error.error?.message ||
                            'Erreur lors du chargement des cotisations'
                    );
                    this.isLoading.set(false);
                }
            });
    }

    searchCotisations(): void {
        this.currentPage.set(0);
        this.loadCotisations();
    }

    resetFilters(): void {
        this.filterAnnee.set(null);
        this.filterStatut.set('');
        this.filterAdherentId.set('');
        this.filterPersonneAChargeId.set('');
        this.currentPage.set(0);
        this.loadCotisations();
    }

    previousPage(): void {
        if (this.currentPage() > 0) {
            this.currentPage.set(this.currentPage() - 1);
            this.loadCotisations();
        }
    }

    nextPage(): void {
        if (this.currentPage() < this.totalPages() - 1) {
            this.currentPage.set(this.currentPage() + 1);
            this.loadCotisations();
        }
    }

    showDetails(cotisation: Cotisation): void {
        this.selectedCotisation.set(cotisation);
        this.showDetailsModal.set(true);
    }

    closeDetailsModal(): void {
        this.showDetailsModal.set(false);
        this.selectedCotisation.set(null);
    }

    deleteCotisation(cotisation: Cotisation): void {
        this.selectedCotisation.set(cotisation);
        this.showDeleteModal.set(true);
    }

    confirmDelete(): void {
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

    cancelDelete(): void {
        this.showDeleteModal.set(false);
        this.selectedCotisation.set(null);
    }

    getBeneficiaire(cotisation: Cotisation): string {
        if (cotisation.personneAChargeId) {
            return `${cotisation.personneAChargeNom} ${cotisation.personneAChargePrenom} (Personne à charge)`;
        }
        return `${cotisation.adherentNom} ${cotisation.adherentPrenom}`;
    }

    getStatutClass(statut: string): string {
        switch (statut) {
            case 'PAYEE': return 'bg-success/10 text-success';
            case 'EN_ATTENTE': return 'bg-warning/10 text-warning';
            case 'EN_RETARD': return 'bg-danger/10 text-danger';
            case 'ANNULEE': return 'bg-slate-200 text-slate-600';
            case 'EXONEREE': return 'bg-info/10 text-info';
            default: return 'bg-slate-200 text-slate-600';
        }
    }

    // Filtrage pour les selects saisissables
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

    toggleAdherentDropdown(): void {
        this.showAdherentDropdown.set(!this.showAdherentDropdown());
        if (this.showAdherentDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-adherent-cotisation');
                input?.focus();
                createIcons({ icons });
            }, 100);
        }
    }

    togglePersonneAChargeDropdown(): void {
        this.showPersonneAChargeDropdown.set(!this.showPersonneAChargeDropdown());
        if (this.showPersonneAChargeDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-pac-cotisation');
                input?.focus();
                createIcons({ icons });
            }, 100);
        }
    }

    clearAdherent(): void {
        this.filterAdherentId.set('');
        this.searchAdherent.set('');
    }

    clearPersonneACharge(): void {
        this.filterPersonneAChargeId.set('');
        this.searchPersonneACharge.set('');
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
