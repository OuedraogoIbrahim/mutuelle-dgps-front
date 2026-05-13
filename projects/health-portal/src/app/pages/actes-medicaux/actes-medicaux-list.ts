import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { ActeMedical, STATUT_ACTE_LABELS, STATUT_ACTE_COLORS, Mutuelle, StatutActeMedical } from '../../models/acte-medical.models';
import { ActesMedicauxPayesBeneficiairesComponent } from './actes-medicaux-payes-beneficiaires';

@Component({
  selector: 'app-actes-medicaux-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ActesMedicauxPayesBeneficiairesComponent],
  templateUrl: './actes-medicaux-list.html'
})
export class ActesMedicauxList implements OnInit, AfterViewInit {
  private router = inject(Router);
  private acteMedicalService = inject(ActeMedicalService);

  // Tab system
  currentTab = signal<'normaux' | 'payes'>('normaux');

  // Signals
  actesMedicaux = signal<ActeMedical[]>([]);
  mutuelles = signal<Mutuelle[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  
  // Filtres
  selectedMutuelleId = signal<string>('');
  selectedStatut = signal<string>('');
  dateDebut = signal<string>('');
  dateFin = signal<string>('');
  
  // Pagination
  currentPage = signal(0);
  pageSize = signal(20);
  totalElements = signal(0);
  totalPages = signal(0);
  
  // Statuts disponibles
  statuts = Object.values(StatutActeMedical);
  
  // Helper functions
  getStatutLabel = (statut: string) => STATUT_ACTE_LABELS[statut as keyof typeof STATUT_ACTE_LABELS] || statut;
  getStatutColor = (statut: string) => STATUT_ACTE_COLORS[statut as keyof typeof STATUT_ACTE_COLORS] || 'secondary';
  
  // Expose Math for template
  protected readonly Math = Math;

  ngOnInit(): void {
    this.loadMutuelles();
    this.loadActesMedicaux();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  switchTab(tab: 'normaux' | 'payes'): void {
    this.currentTab.set(tab);
    setTimeout(() => createIcons({ icons }), 50);
  }

  loadMutuelles(): void {
    this.acteMedicalService.getMutuelles().subscribe({
      next: (response) => {
        this.mutuelles.set(response.content);
      },
      error: (error) => {
      }
    });
  }

  loadActesMedicaux(page: number = 0): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.acteMedicalService.getActesMedicaux(
      page,
      this.pageSize(),
      'dateActe',
      'desc',
      this.selectedMutuelleId() || undefined,
      this.selectedStatut() || undefined,
      this.dateDebut() || undefined,
      this.dateFin() || undefined
    ).subscribe({
      next: (response) => {
        this.actesMedicaux.set(response.content);
        this.currentPage.set(response.number);
        this.totalElements.set(response.totalElements);
        this.totalPages.set(response.totalPages);
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error) => {
        
        // Message plus explicite selon le type d'erreur
        let message = 'Impossible de charger les actes mÃ©dicaux.';
        if (error.status === 0) {
          message = 'Le serveur backend n\'est pas accessible. Veuillez dÃ©marrer le serveur backend.';
        } else if (error.status === 404) {
          message = 'Endpoint API non trouvÃ©. Veuillez vÃ©rifier que l\'API backend est configurÃ©e correctement.';
        } else if (error.status === 401 || error.status === 403) {
          message = 'AccÃ¨s non autorisÃ©. Veuillez vous reconnecter.';
        } else if (error.error?.message) {
          message = error.error.message;
        }
        
        this.errorMessage.set(message);
        this.isLoading.set(false);
      }
    });
  }

  onPageChange(page: number): void {
    this.loadActesMedicaux(page);
  }

  applyFilters(): void {
    this.loadActesMedicaux(0);
  }

  resetFilters(): void {
    this.selectedMutuelleId.set('');
    this.selectedStatut.set('');
    this.dateDebut.set('');
    this.dateFin.set('');
    this.loadActesMedicaux(0);
  }

  viewActe(acteId: string): void {
    this.router.navigate(['/actes-medicaux', acteId]);
  }

  createActe(): void {
    this.router.navigate(['/actes-medicaux', 'nouveau']);
  }
}

