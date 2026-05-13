import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { StructureAccompagnementService } from '../../services/structure-accompagnement.service';
import { StructureAccompagnement } from '../../models/structure-accompagnement.models';

@Component({
  selector: 'app-structures-accompagnement',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './structures-accompagnement.html'
})
export class StructuresAccompagnementComponent implements OnInit {
  private structureService = inject(StructureAccompagnementService);
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);

  structures: StructureAccompagnement[] = [];
  filteredStructures: StructureAccompagnement[] = [];
  
  loading = false;
  error = '';
  searchTerm = '';
  statutFilter: string = '';
  
  showToggleModal = false;
  structureToToggle: StructureAccompagnement | null = null;

  ngOnInit() {
    this.loadStructures();
  }

  loadStructures() {
    this.loading = true;
    this.error = '';

    this.structureService.getAllStructures().subscribe({
      next: (data: StructureAccompagnement[]) => {
        this.structures = data || [];
        this.filterStructures();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Impossible de charger les structures.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  filterStructures() {
    let filtered = [...this.structures];
    
    // Filtre par statut
    if (this.statutFilter) {
      filtered = filtered.filter(s => s.statut === this.statutFilter);
    }
    
    // Filtre par recherche textuelle
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(s => 
        s.raisonSociale.toLowerCase().includes(term) ||
        s.sigle.toLowerCase().includes(term) ||
        (s.mail && s.mail.toLowerCase().includes(term))
      );
    }
    
    this.filteredStructures = filtered;
  }

  openToggleModal(structure: StructureAccompagnement) {
    this.structureToToggle = structure;
    this.showToggleModal = true;
  }

  closeToggleModal() {
    this.showToggleModal = false;
    this.structureToToggle = null;
  }

  confirmToggleStatut() {
    if (!this.structureToToggle) return;
    
    this.structureService.toggleStatut(this.structureToToggle.id).subscribe({
      next: (updated) => {
        this.closeToggleModal();
        const newStatut = updated.statut === 'ACTIVE' ? 'activÃ©e' : 'dÃ©sactivÃ©e';
        this.notificationService.success(`Structure ${newStatut} avec succÃ¨s`);
        this.loadStructures();
      },
      error: (err: any) => {
        this.closeToggleModal();
        this.notificationService.error('Erreur lors du changement de statut');
      }
    });
  }
}

