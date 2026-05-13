import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { createIcons, icons } from 'lucide';
import { AssignationService } from '../../services/assignation.service';
import { MesDossiersResponse } from '../../models/assignation.models';

@Component({
    selector: 'app-mes-dossiers',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './mes-dossiers.html',
    styleUrls: ['./mes-dossiers.css']
})
export class MesDossiersComponent implements OnInit, AfterViewInit {
    private assignationService = inject(AssignationService);

    // Expose Math for template
    Math = Math;

    // State
    dossiers = signal<MesDossiersResponse[]>([]);
    loading = signal(true);
    error = signal<string | null>(null);

    // Pagination
    currentPage = signal(1);
    pageSize = signal(10);
    totalItems = signal(0);
    totalPages = signal(0);

    // Filters
    searchTerm = signal('');
    statutFilter = signal<string>('');

    ngOnInit() {
        this.loadDossiersAssignes();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadDossiersAssignes() {
        this.loading.set(true);
        this.error.set(null);

        this.assignationService.getMesDossiersAssignes(
            this.currentPage() - 1,
            this.pageSize(),
            this.searchTerm(),
            this.statutFilter()
        ).subscribe({
            next: (response) => {
                this.dossiers.set(response.content || []);
                this.totalItems.set(response.page.totalElements || 0);
                this.totalPages.set(response.page.totalPages || 0);
                this.loading.set(false);
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Erreur lors du chargement des dossiers assignÃ©s');
                this.dossiers.set([]);
                this.loading.set(false);
            }
        });
    }

    appliquerFiltres() {
        this.currentPage.set(1);
        this.loadDossiersAssignes();
    }

    reinitialiserFiltres() {
        this.searchTerm.set('');
        this.statutFilter.set('');
        this.currentPage.set(1);
        this.loadDossiersAssignes();
    }

    onPageChange(page: number) {
        this.currentPage.set(page);
        this.loadDossiersAssignes();
    }

    getStatutBadgeClass(statut: string): string {
        const classes: Record<string, string> = {
            'EN_ATTENTE': 'bg-amber-100 text-amber-800',
            'EN_COURS_TRAITEMENT': 'bg-blue-100 text-blue-800',
            'APPROUVEE': 'bg-green-100 text-green-800',
            'REJETEE': 'bg-red-100 text-red-800',
            'ANNULEE': 'bg-gray-100 text-gray-800'
        };
        return classes[statut] || 'bg-gray-100 text-gray-800';
    }

    getStatutLibelle(statut: string): string {
        const libelles: Record<string, string> = {
            'EN_ATTENTE': 'En attente',
            'EN_COURS_TRAITEMENT': 'En cours de traitement',
            'APPROUVEE': 'ApprouvÃ©e',
            'REJETEE': 'RejetÃ©e',
            'ANNULEE': 'AnnulÃ©e'
        };
        return libelles[statut] || statut;
    }

    getNiveauBadgeClass(niveau: string): string {
        const classes: Record<string, string> = {
            'PRIMAIRE': 'bg-green-100 text-green-800',
            'SECONDAIRE': 'bg-blue-100 text-blue-800',
            'TERTIAIRE': 'bg-purple-100 text-purple-800'
        };
        return classes[niveau] || 'bg-gray-100 text-gray-800';
    }

    getPages(): number[] {
        const pages: number[] = [];
        const total = this.totalPages();
        const current = this.currentPage();
        
        if (total === 0) return [];
        
        // Toujours afficher la premiÃ¨re page
        pages.push(1);
        
        // Afficher les pages autour de la page courante
        for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
            if (!pages.includes(i)) {
                pages.push(i);
            }
        }
        
        // Toujours afficher la derniÃ¨re page
        if (total > 1 && !pages.includes(total)) {
            pages.push(total);
        }
        
        return pages.sort((a, b) => a - b);
    }

    shouldShowEllipsisBefore(page: number, index: number): boolean {
        return index > 0 && page - this.getPages()[index - 1] > 1;
    }

    shouldShowEllipsisAfter(page: number, index: number): boolean {
        const pages = this.getPages();
        return index < pages.length - 1 && pages[index + 1] - page > 1;
    }
}

