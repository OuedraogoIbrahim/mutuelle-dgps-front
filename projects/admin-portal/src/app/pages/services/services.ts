import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServiceService } from '../../services/service.service';
// import { CategorieServiceService } from '../../services/categorie-service.service';
import { Service } from '../../models/service.models';
// import { CategorieService } from '../../models/categorie-service.models';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './services.html'
})
export class ServicesComponent implements OnInit {
  services: Service[] = [];
  // categories: CategorieService[] = [];
  loading = false;
  error = '';

  // Pagination
  page = 0;
  size = 10;
  totalPages = 0;
  totalElements = 0;

  // Filters
  searchTerm = '';
  statutFilter = '';
  categorieFilter = '';

  // Modals
  showToggleModal = false;
  showDeleteModal = false;
  selectedService: Service | null = null;
  deleteWarning = '';
  deleting = false;

  constructor(
    private serviceService: ServiceService,
    // private categorieServiceService: CategorieServiceService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadServices();
    // this.loadCategories();
  }

  loadServices(): void {
    this.loading = true;
    this.error = '';

    this.serviceService.getServices(this.page, this.size).subscribe({
      next: (response) => {
        this.services = response.content;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des services';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // loadCategories(): void {
  //   this.categorieServiceService.getCategoriesServices().subscribe({
  //     next: (categories) => {
  //       this.categories = categories;
  //       this.cdr.markForCheck();
  //     },
  //     error: (err) => {
  //       console.error('Error loading categories:', err);
  //     }
  //   });
  // }

  get filteredServices(): Service[] {
    return this.services.filter(service => {
      const matchesSearch = !this.searchTerm ||
        service.code.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        service.libelle.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatut = !this.statutFilter || service.statut === this.statutFilter;

      const matchesCategorie = !this.categorieFilter || service.categorieCode === this.categorieFilter;

      return matchesSearch && matchesStatut && matchesCategorie;
    });
  }

  previousPage(): void {
    if (this.page > 0) {
      this.page--;
      this.loadServices();
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadServices();
    }
  }

  goToPage(pageNumber: number): void {
    this.page = pageNumber;
    this.loadServices();
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  openToggleModal(service: Service): void {
    this.selectedService = service;
    this.showToggleModal = true;
  }

  closeToggleModal(): void {
    this.showToggleModal = false;
    this.selectedService = null;
  }

  confirmToggle(): void {
    if (!this.selectedService) return;

    this.serviceService.toggleStatut(this.selectedService.id.toString()).subscribe({
      next: () => {
        this.closeToggleModal();
        this.loadServices();
      },
      error: (err) => {
        this.error = 'Erreur lors du changement de statut';
        this.closeToggleModal();
        this.cdr.markForCheck();
      }
    });
  }

  openDeleteModal(service: Service): void {
    this.selectedService = service;
    this.deleteWarning = '';
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.selectedService = null;
    this.deleteWarning = '';
  }

  confirmDelete(): void {
    if (!this.selectedService) return;

    this.deleting = true;
    this.deleteWarning = '';
    this.serviceService.deleteService(this.selectedService.id.toString()).subscribe({
      next: (response) => {
        this.deleting = false;
        this.closeDeleteModal();
        this.loadServices();
      },
      error: (err) => {
        if (err.status === 409) {
          this.deleteWarning = 'Ce service ne peut pas Ãªtre supprimÃ© car il est utilisÃ© par des packs ou des prestations.';
        } else if (err.status === 400) {
          this.deleteWarning = 'RequÃªte invalide. Veuillez vÃ©rifier les donnÃ©es.';
        } else if (err.status === 403) {
          this.deleteWarning = 'Vous n\'avez pas les permissions nÃ©cessaires pour supprimer ce service.';
        } else {
          this.deleteWarning = 'Erreur lors de la suppression du service.';
        }
        this.deleting = false;
        this.cdr.markForCheck();
      }
    });
  }
}

