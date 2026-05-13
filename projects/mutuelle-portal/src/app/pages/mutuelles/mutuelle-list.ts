import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MutuelleService, Mutuelle } from '@mutuelle/core';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-mutuelle-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './mutuelle-list.html',
  styleUrl: './mutuelle-list.css'
})
export class MutuelleList implements OnInit, AfterViewInit {
  private mutuelleService = inject(MutuelleService);
  private router = inject(Router);

  mutuelles$ = this.mutuelleService.getAll();
  filteredMutuelles: Mutuelle[] = [];
  loading = false;
  searchQuery = '';
  selectedStatut: 'ALL' | 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE' = 'ALL';

  ngOnInit() {
    // Subscribe continuously to service updates (including new creations/modifications)
    this.mutuelles$.subscribe(mutuelles => {
      this.filteredMutuelles = mutuelles;
      this.applyFilters();
    });
  }

  ngAfterViewInit() {
    createIcons({ icons });
  }

  applyFilters() {
    this.mutuelles$.subscribe(mutuelles => {
      let filtered = mutuelles;

      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(m =>
          m.nom.toLowerCase().includes(query) ||
          m.code.toLowerCase().includes(query) ||
          m.email?.toLowerCase().includes(query) ||
          m.telephone?.includes(query)
        );
      }

      if (this.selectedStatut !== 'ALL') {
        filtered = filtered.filter(m => m.statut === this.selectedStatut);
      }

      this.filteredMutuelles = filtered;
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
    this.router.navigate(['/mutuelles', id]);
  }

  editMutuelle(id: string, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/mutuelles', id, 'edit']);
  }

  deleteMutuelle(id: string, event: Event) {
    event.stopPropagation();
    if (confirm('Êtes-vous sûr de vouloir supprimer cette mutuelle ?')) {
      this.mutuelleService.delete(id).subscribe(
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
    this.router.navigate(['/mutuelles', 'new']);
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case 'ACTIVE':
        return 'badge badge-success';
      case 'SUSPENDUE':
        return 'badge badge-warning';
      case 'DISSOUTE':
        return 'badge badge-danger';
      default:
        return 'badge badge-secondary';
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
