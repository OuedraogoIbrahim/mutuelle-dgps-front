import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Localite, LocaliteService, Commune, CommuneService } from '@mutuelle/core';

@Component({
  selector: 'app-localites',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './localites.html',
  styleUrl: './localites.css',
})
export class LocalitesComponent implements OnInit {
  localites: Localite[] = [];
  filteredLocalites: Localite[] = [];
  communes: Commune[] = [];
  searchTerm: string = '';
  selectedCommuneFilter: string = '';
  selectedTypeFilter: string = '';
  isLoading: boolean = false;

  showModal: boolean = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedLocalite: Localite | null = null;

  formData = {
    commune_id: '',
    nom: '',
    type: undefined as 'VILLAGE' | 'SECTEUR' | 'QUARTIER' | undefined,
    actif: true,
  };

  constructor(
    private localiteService: LocaliteService,
    private communeService: CommuneService
  ) {}

  ngOnInit(): void {
    this.loadCommunes();
    this.loadLocalites();
  }

  loadCommunes(): void {
    this.communeService.getAllWithProvince().subscribe({
      next: (data) => (this.communes = data),
      error: (err) => console.error('Erreur:', err),
    });
  }

  loadLocalites(): void {
    this.isLoading = true;
    this.localiteService.getAllWithCommune().subscribe({
      next: (data) => {
        this.localites = data;
        this.filterLocalites();
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
      },
    });
  }

  filterLocalites(): void {
    let result = this.localites;

    if (this.selectedCommuneFilter) {
      result = result.filter((l) => l.commune_id === this.selectedCommuneFilter);
    }

    if (this.selectedTypeFilter) {
      result = result.filter((l) => l.type === this.selectedTypeFilter);
    }

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(
        (localite) =>
          localite.nom.toLowerCase().includes(term) ||
          localite.commune?.nom.toLowerCase().includes(term)
      );
    }

    this.filteredLocalites = result;
  }

  openCreateModal(): void {
    this.modalMode = 'create';
    this.selectedLocalite = null;
    this.resetForm();
    this.showModal = true;
  }

  openEditModal(localite: Localite): void {
    this.modalMode = 'edit';
    this.selectedLocalite = localite;
    this.formData = {
      commune_id: localite.commune_id,
      nom: localite.nom,
      type: localite.type,
      actif: localite.actif,
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.resetForm();
  }

  resetForm(): void {
    this.formData = {
      commune_id: '',
      nom: '',
      type: undefined,
      actif: true,
    };
  }

  saveLocalite(): void {
    if (this.modalMode === 'create') {
      this.localiteService.create(this.formData).subscribe({
        next: () => {
          this.loadLocalites();
          this.closeModal();
        },
        error: (err) => console.error('Erreur:', err),
      });
    } else {
      if (!this.selectedLocalite) return;
      this.localiteService.update(this.selectedLocalite.id, this.formData).subscribe({
        next: () => {
          this.loadLocalites();
          this.closeModal();
        },
        error: (err) => console.error('Erreur:', err),
      });
    }
  }

  toggleActif(localite: Localite): void {
    this.localiteService.toggleActif(localite.id).subscribe({
      next: () => this.loadLocalites(),
      error: (err) => console.error('Erreur:', err),
    });
  }

  deleteLocalite(localite: Localite): void {
    if (confirm(`Voulez-vous vraiment supprimer la localitÃ© "${localite.nom}" ?`)) {
      this.localiteService.delete(localite.id).subscribe({
        next: () => this.loadLocalites(),
        error: (err) => console.error('Erreur:', err),
      });
    }
  }
}

