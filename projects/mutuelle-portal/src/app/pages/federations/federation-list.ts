import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FederationService, Federation } from '@mutuelle/core';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-federation-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './federation-list.html',
  styleUrl: './federation-list.css'
})
export class FederationList implements OnInit, AfterViewInit {
  private federationService = inject(FederationService);
  private router = inject(Router);

  federations$ = this.federationService.getAll();
  filteredFederations: Federation[] = [];
  loading = false;
  searchQuery = '';
  selectedStatut: 'ALL' | 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE' = 'ALL';

  ngOnInit() {
    // Subscribe continuously to service updates (including new creations/modifications)
    this.federations$.subscribe(federations => {
      this.filteredFederations = federations;
      this.applyFilters();
    });
  }

  ngAfterViewInit() {
    createIcons({ icons });
  }

  applyFilters() {
    this.federations$.subscribe(federations => {
      let filtered = federations;

      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(f =>
          f.nom.toLowerCase().includes(query) ||
          f.code.toLowerCase().includes(query) ||
          f.email?.toLowerCase().includes(query)
        );
      }

      if (this.selectedStatut !== 'ALL') {
        filtered = filtered.filter(f => f.statut === this.selectedStatut);
      }

      this.filteredFederations = filtered;
    });
  }

  onSearch() {
    this.applyFilters();
  }

  onStatusFilter(statut: 'ALL' | 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE') {
    this.selectedStatut = statut;
    this.applyFilters();
  }

  viewDetails(id: string) {
    this.router.navigate(['/federations', id]);
  }

  editFederation(id: string, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/federations', id, 'edit']);
  }

  deleteFederation(id: string, event: Event) {
    event.stopPropagation();
    if (confirm('ÃŠtes-vous sÃ»r de vouloir supprimer cette fÃ©dÃ©ration ?')) {
      this.federationService.delete(id).subscribe(
        success => {
          if (success) {
          } else {
            alert('Erreur lors de la suppression');
          }
        },
        error => {
          alert('Erreur lors de la suppression');
        }
      );
    }
  }

  createNew() {
    this.router.navigate(['/federations', 'new']);
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'SUSPENDUE':
        return 'bg-yellow-100 text-yellow-800';
      case 'DISSOUTE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'ACTIVE':
        return 'Active';
      case 'SUSPENDUE':
        return 'Suspendue';
      case 'DISSOUTE':
        return 'Dissoute';
      default:
        return statut;
    }
  }
}

