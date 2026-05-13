import { Component, inject, OnInit, AfterViewInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { 
    ParrainAPIService, 
    Parrain,
    Filleul,
    RemoveFilleulsRequest
} from '@mutuelle/core';
import { NotificationService } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-parrain-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './parrain-detail.html'
})
export class ParrainDetail implements OnInit, AfterViewInit {
  protected Math = Math;
  private readonly parrainService = inject(ParrainAPIService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // État
  parrain = signal<Parrain | null>(null);
  loading = signal(false);
  
  // Sélection multiple de filleuls
  selectedFilleulIds = signal<Set<string>>(new Set());
  
  // Pagination pour les filleuls
  currentPage = signal(1);
  itemsPerPage = 10;

  // Filleuls paginés
  paginatedFilleuls = computed(() => {
    const filleuls = this.parrain()?.filleuls || [];
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return filleuls.slice(start, end);
  });

  // Nombre total de pages
  totalPages = computed(() => {
    const filleuls = this.parrain()?.filleuls || [];
    return Math.ceil(filleuls.length / this.itemsPerPage);
  });

  // Vérifier si tous les filleuls de la page sont sélectionnés
  allSelected = computed(() => {
    const paginated = this.paginatedFilleuls();
    if (paginated.length === 0) return false;
    return paginated.every(f => this.selectedFilleulIds().has(f.id));
  });

  // Nombre de filleuls sélectionnés
  selectedCount = computed(() => this.selectedFilleulIds().size);

  ngOnInit() {
    this.loadParrain();
  }

  ngAfterViewInit() {
    // Initialiser les icônes après le rendu
    setTimeout(() => createIcons({ icons }), 0);
  }

  loadParrain() {
    const id = this.route.snapshot.params['id'];
    if (!id) {
      this.router.navigate(['/parrains']);
      return;
    }

    this.loading.set(true);
    this.parrainService.getParrainById(id).subscribe({
      next: (parrain) => {
        this.parrain.set(parrain);
        this.loading.set(false);
        this.selectedFilleulIds.set(new Set()); // Réinitialiser la sélection
        setTimeout(() => createIcons({ icons }), 0); // Rafraîchir les icônes
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du chargement des détails');
        this.loading.set(false);
        this.router.navigate(['/parrains']);
      }
    });
  }

  // Navigation pagination
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      setTimeout(() => createIcons({ icons }), 0);
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.set(this.currentPage() + 1);
      setTimeout(() => createIcons({ icons }), 0);
    }
  }

  previousPage() {
    if (this.currentPage() > 1) {
      this.currentPage.set(this.currentPage() - 1);
      setTimeout(() => createIcons({ icons }), 0);
    }
  }

  // Actions
  goToEdit() {
    const parrain = this.parrain();
    if (parrain) {
      this.router.navigate(['/parrains', parrain.id, 'edit']);
    }
  }

  goBack() {
    this.router.navigate(['/parrains']);
  }

  addFilleul() {
    // Rediriger vers la liste où l'utilisateur peut ajouter des filleuls
    this.router.navigate(['/parrains']);
  }

  // Sélection multiple
  toggleFilleulSelection(filleulId: string) {
    const current = new Set(this.selectedFilleulIds());
    if (current.has(filleulId)) {
      current.delete(filleulId);
    } else {
      current.add(filleulId);
    }
    this.selectedFilleulIds.set(current);
  }

  toggleSelectAll() {
    const paginated = this.paginatedFilleuls();
    const current = new Set(this.selectedFilleulIds());
    
    if (this.allSelected()) {
      // Désélectionner tous les filleuls de la page
      paginated.forEach(f => current.delete(f.id));
    } else {
      // Sélectionner tous les filleuls de la page
      paginated.forEach(f => current.add(f.id));
    }
    
    this.selectedFilleulIds.set(current);
  }

  isFilleulSelected(filleulId: string): boolean {
    return this.selectedFilleulIds().has(filleulId);
  }

  removeFilleul(filleul: Filleul) {
    const parrain = this.parrain();
    if (!parrain) return;

    if (!confirm(`Voulez-vous vraiment retirer ${filleul.nom} ${filleul.prenom} de ce parrain ?`)) {
      return;
    }

    const request: RemoveFilleulsRequest = {
      filleuls: [{
        type: filleul.type,
        filleulId: filleul.id
      }]
    };

    this.parrainService.removeFilleuls(parrain.id, request).subscribe({
      next: () => {
        this.notificationService.success('Filleul retiré avec succès');
        this.loadParrain();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du retrait du filleul');
      }
    });
  }

  removeSelectedFilleuls() {
    const parrain = this.parrain();
    const selectedIds = this.selectedFilleulIds();
    
    if (!parrain || selectedIds.size === 0) return;

    const count = selectedIds.size;
    if (!confirm(`Voulez-vous vraiment retirer ${count} filleul${count > 1 ? 's' : ''} de ce parrain ?`)) {
      return;
    }

    // Créer la liste des filleuls à retirer
    const filleulsToRemove = (parrain.filleuls || [])
      .filter(f => selectedIds.has(f.id))
      .map(f => ({
        type: f.type,
        filleulId: f.id
      }));

    const request: RemoveFilleulsRequest = {
      filleuls: filleulsToRemove
    };

    this.parrainService.removeFilleuls(parrain.id, request).subscribe({
      next: () => {
        this.notificationService.success(`${count} filleul${count > 1 ? 's retirés' : ' retiré'} avec succès`);
        this.loadParrain();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du retrait des filleuls');
      }
    });
  }

  getFilleulTypeLabel(type: string): string {
    return type === 'ADHERENT' ? 'Adhérent' : 'Personne à charge';
  }

  getFilleulTypeBadgeClass(type: string): string {
    return type === 'ADHERENT' 
      ? 'bg-blue-100 text-blue-800' 
      : 'bg-purple-100 text-purple-800';
  }

  payerCotisation() {
    const parrainId = this.parrain()?.id;
    if (parrainId) {
      this.router.navigate(['/cotisations/parrains/new'], {
        queryParams: { parrainId }
      });
    }
  }
}
