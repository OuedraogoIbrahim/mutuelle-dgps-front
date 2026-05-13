import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { createIcons, icons } from 'lucide';
import { DemandeAgrementService } from '../../services/demande-agrement.service';
import {
    DemandeAgrement,
    StatutDemande,
    STATUT_LABELS,
    STATUT_COLORS,
    TYPE_MUTUELLE_LABELS,
    DOMAINE_ACTIVITE_LABELS,
    TypeMutuelle
} from '../../models/demande-agrement.models';

@Component({
    selector: 'app-demandes-agrement-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './demandes-agrement-list.html',
    styleUrl: './demandes-agrement-list.css'
})
export class DemandesAgrementList implements OnInit, AfterViewInit {
    private demandeService = inject(DemandeAgrementService);

    demandes = signal<DemandeAgrement[]>([]);
    loading = signal(true);
    error = signal<string | null>(null);
    selectedDemandType = signal<'mutuelle' | 'federation' | 'union'>('mutuelle');

    // Pagination
    currentPage = signal(0);
    totalPages = signal(0);
    totalItems = signal(0);
    pageSize = signal(10);

    // Filters
    selectedStatut = '';
    searchQuery = '';

    // Enums
    statuts = Object.values(StatutDemande);
    statutLabels = STATUT_LABELS;
    statutColors = STATUT_COLORS;
    typeMutuelleLabels = TYPE_MUTUELLE_LABELS;
    domaineActiviteLabels = DOMAINE_ACTIVITE_LABELS;

    ngOnInit() {
        this.loadDemandes();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadDemandes() {
        this.loading.set(true);
        this.error.set(null);

        const demandType = this.selectedDemandType();
        let serviceCall;

        switch (demandType) {
            case 'federation':
                serviceCall = this.demandeService.getAllFederations(
                    this.currentPage(),
                    this.pageSize(),
                    'dateSoumission',
                    'desc',
                    this.searchQuery.trim() || undefined,
                    this.selectedStatut || undefined
                );
                break;
            case 'union':
                serviceCall = this.demandeService.getAllUnions(
                    this.currentPage(),
                    this.pageSize(),
                    'dateSoumission',
                    'desc',
                    this.searchQuery.trim() || undefined,
                    this.selectedStatut || undefined
                );
                break;
            default:
                serviceCall = this.demandeService.getAll(
                    this.currentPage(),
                    this.pageSize(),
                    'dateSoumission',
                    'desc',
                    this.searchQuery.trim() || undefined,
                    this.selectedStatut || undefined
                );
        }

        serviceCall.subscribe({
            next: (response) => {
                this.demandes.set(response.data);
                this.totalPages.set(response.totalPages);
                this.totalItems.set(response.totalItems);
                this.loading.set(false);

                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du chargement des demandes';
                this.error.set(errorMessage);
                this.loading.set(false);
            }
        });
    }

    appliquerFiltres() {
        this.currentPage.set(0);
        this.loadDemandes();
    }

    reinitialiserFiltres() {
        this.selectedStatut = '';
        this.searchQuery = '';
        this.currentPage.set(0);
        this.loadDemandes();
    }

    changeDemandType(type: 'mutuelle' | 'federation' | 'union') {
        this.selectedDemandType.set(type);
        this.currentPage.set(0);
        this.selectedStatut = '';
        this.searchQuery = '';
        this.loadDemandes();
    }

    goToPage(page: number) {
        if (page >= 0 && page < this.totalPages()) {
            this.currentPage.set(page);
            this.loadDemandes();
        }
    }

    getStatutLabel(statut: string): string {
        return STATUT_LABELS[statut as StatutDemande] || statut;
    }

    getStatutColor(statut: string): string {
        return STATUT_COLORS[statut as StatutDemande] || 'bg-gray-100 text-gray-800';
    }

    getTypeLabel(type: string): string {
        return TYPE_MUTUELLE_LABELS[type as TypeMutuelle] || type;
    }

    getPages(): number[] {
        const pages: number[] = [];
        const total = this.totalPages();
        const current = this.currentPage();

        let start = Math.max(0, current - 2);
        let end = Math.min(total - 1, current + 2);

        if (end - start < 4) {
            if (start === 0) end = Math.min(total - 1, 4);
            else start = Math.max(0, total - 5);
        }

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        return pages;
    }

    getDomaineActiviteLabel(domaineActivite: string | undefined): string {
        if (!domaineActivite) return '-';
        return (this.domaineActiviteLabels as any)[domaineActivite] || domaineActivite;
    }
}

