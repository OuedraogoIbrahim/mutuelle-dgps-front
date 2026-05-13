import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { OrganisationsActualitesService } from '../../services/organisations-actualites.service';
import { AuthService } from '../../services/auth.service';
import {
  OrganisationsActualiteDTO,
  OrganisationActualiteStatut,
  OrganisationsActualiteCreateDTO,
  OrganisationsActualiteUpdateDTO
} from '../../models/organisations-actualites.models';

@Component({
  selector: 'app-organisations-actualites',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './organisations-actualites.html',
  styleUrl: './organisations-actualites.css'
})
export class OrganisationsActualitesComponent implements OnInit, AfterViewInit {
  private actualitesService = inject(OrganisationsActualitesService);
  private authService = inject(AuthService);
  private router = inject(Router);

  // Ã‰tat
  actualites = signal<OrganisationsActualiteDTO[]>([]);
  loading = signal(true);
  error = signal('');
  successMessage = signal('');

  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalElements = signal(0);
  totalPages = signal(0);

  // Modaux
  showCreateModal = signal(false);
  showViewModal = signal(false);
  showDetailModal = signal(false);
  showPublishModal = signal(false);
  showArchiveModal = signal(false);
  showDeleteModal = signal(false);
  selectedActualite = signal<OrganisationsActualiteDTO | null>(null);
  pendingAction = signal<'publish' | 'archive' | 'delete' | null>(null);

  // Formulaire
  formData = signal({
    titre: '',
    description: '',
    image: ''
  });

  // Fichier image
  imageFile = signal<File | null>(null);
  imagePreview = signal<string | null>(null);
  imageError = signal('');
  imageDragActive = signal(false);

  // Constantes image
  private readonly MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
  private readonly ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

  // Statuts disponibles
  statuts = Object.values(OrganisationActualiteStatut);

  // Utilisateur courant
  currentUser = signal<any>(null);

  // Expose Math for template
  protected readonly Math = Math;

  ngOnInit() {
    this.currentUser.set(this.authService.getCurrentUser());
    this.loadActualites();
  }

  ngAfterViewInit() {
    setTimeout(() => createIcons({ icons }), 100);
  }

  /**
   * Charge les actualitÃ©s de l'organisation
   */
  loadActualites() {
    this.loading.set(true);
    this.error.set('');

    this.actualitesService.getActualites(this.currentPage(), this.pageSize()).subscribe({
      next: (response) => {
        this.actualites.set(response.data);
        this.totalElements.set(response.totalElements);
        this.totalPages.set(response.totalPages);
        this.loading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error) => {
        this.error.set('Erreur lors du chargement des actualitÃ©s.');
        this.loading.set(false);
      }
    });
  }

  /**
   * Ouvre le modal de crÃ©ation
   */
  openCreateModal() {
    this.formData.set({ titre: '', description: '', image: '' });
    this.imageFile.set(null);
    this.imagePreview.set(null);
    this.imageError.set('');
    this.showCreateModal.set(true);
    setTimeout(() => createIcons({ icons }), 50);
  }

  /**
   * Ouvre le modal de visualisation
   */
  openViewModal(actualite: OrganisationsActualiteDTO) {
    this.selectedActualite.set(actualite);
    this.showViewModal.set(true);
    setTimeout(() => createIcons({ icons }), 50);
  }

  /**
   * Ouvre le modal de dÃ©tail/Ã©dition
   */
  openDetailModal(actualite: OrganisationsActualiteDTO) {
    this.selectedActualite.set(actualite);
    this.formData.set({
      titre: actualite.titre,
      description: actualite.description,
      image: actualite.image || ''
    });
    this.showDetailModal.set(true);
    setTimeout(() => createIcons({ icons }), 50);
  }

  /**
   * Ferme tous les modaux
   */
  closeModals() {
    this.showCreateModal.set(false);
    this.showViewModal.set(false);
    this.showDetailModal.set(false);
    this.showPublishModal.set(false);
    this.showArchiveModal.set(false);
    this.showDeleteModal.set(false);
    this.selectedActualite.set(null);
    this.pendingAction.set(null);
  }

  /**
   * CrÃ©e une nouvelle actualitÃ©
   */
  createActualite() {
    const form = this.formData();

    // Validation
    if (!form.titre || form.titre.length < 3 || form.titre.length > 200) {
      this.error.set('Le titre doit contenir entre 3 et 200 caractÃ¨res.');
      return;
    }

    if (!form.description || form.description.length < 10 || form.description.length > 5000) {
      this.error.set('La description doit contenir entre 10 et 5000 caractÃ¨res.');
      return;
    }

    const dto: OrganisationsActualiteCreateDTO = {
      titre: form.titre,
      description: form.description
    };

    this.actualitesService.createActualite(dto, this.imageFile() || undefined).subscribe({
      next: (response) => {
        this.successMessage.set('ActualitÃ© crÃ©Ã©e avec succÃ¨s');
        this.closeModals();
        this.currentPage.set(0);
        this.loadActualites();
        setTimeout(() => this.successMessage.set(''), 4000);
      },
      error: (error) => {
        this.error.set(error.error?.message || 'Erreur lors de la crÃ©ation');
      }
    });
  }

  /**
   * Met Ã  jour une actualitÃ©
   */
  updateActualite() {
    const actualite = this.selectedActualite();
    if (!actualite) return;

    const form = this.formData();

    // Validation
    if (!form.titre || form.titre.length < 3 || form.titre.length > 200) {
      this.error.set('Le titre doit contenir entre 3 et 200 caractÃ¨res.');
      return;
    }

    if (!form.description || form.description.length < 10 || form.description.length > 5000) {
      this.error.set('La description doit contenir entre 10 et 5000 caractÃ¨res.');
      return;
    }

    const dto: OrganisationsActualiteUpdateDTO = {
      titre: form.titre,
      description: form.description
    };

    this.actualitesService.updateActualite(actualite.id, dto, this.imageFile() || undefined).subscribe({
      next: (response) => {
        this.successMessage.set('ActualitÃ© mise Ã  jour avec succÃ¨s');
        this.closeModals();
        this.loadActualites();
        setTimeout(() => this.successMessage.set(''), 4000);
      },
      error: (error) => {
        this.error.set(error.error?.message || 'Erreur lors de la mise Ã  jour');
      }
    });
  }

  /**
   * Publie une actualitÃ©
   */
  publishActualite(actualite: OrganisationsActualiteDTO) {
    this.selectedActualite.set(actualite);
    this.pendingAction.set('publish');
    this.showPublishModal.set(true);
    setTimeout(() => createIcons({ icons }), 50);
  }

  /**
   * Confirme la publication
   */
  confirmPublish() {
    const actualite = this.selectedActualite();
    if (!actualite) return;

    this.actualitesService.publishActualite(actualite.id).subscribe({
      next: (response) => {
        this.successMessage.set('ActualitÃ© soumise avec succÃ¨s');
        this.closeModals();
        this.loadActualites();
        setTimeout(() => this.successMessage.set(''), 4000);
      },
      error: (error) => {
        this.error.set(error.error?.message || 'Erreur lors de la publication');
        this.closeModals();
      }
    });
  }

  /**
   * Archive une actualitÃ©
   */
  archiveActualite(actualite: OrganisationsActualiteDTO) {
    this.selectedActualite.set(actualite);
    this.pendingAction.set('archive');
    this.showArchiveModal.set(true);
    setTimeout(() => createIcons({ icons }), 50);
  }

  /**
   * Confirme l'archivage
   */
  confirmArchive() {
    const actualite = this.selectedActualite();
    if (!actualite) return;

    const dto: OrganisationsActualiteUpdateDTO = {
      statut: OrganisationActualiteStatut.ARCHIVE
    };

    this.actualitesService.updateActualite(actualite.id, dto).subscribe({
      next: (response) => {
        this.successMessage.set('ActualitÃ© archivÃ©e avec succÃ¨s');
        this.closeModals();
        this.loadActualites();
        setTimeout(() => this.successMessage.set(''), 4000);
      },
      error: (error) => {
        this.error.set(error.error?.message || 'Erreur lors de l\'archivage');
        this.closeModals();
      }
    });
  }

  /**
   * Supprime une actualitÃ©
   */
  deleteActualite(actualite: OrganisationsActualiteDTO) {
    this.selectedActualite.set(actualite);
    this.pendingAction.set('delete');
    this.showDeleteModal.set(true);
    setTimeout(() => createIcons({ icons }), 50);
  }

  /**
   * Confirme la suppression
   */
  confirmDelete() {
    const actualite = this.selectedActualite();
    if (!actualite) return;

    this.actualitesService.deleteActualite(actualite.id).subscribe({
      next: (response) => {
        this.successMessage.set('ActualitÃ© supprimÃ©e avec succÃ¨s');
        this.closeModals();
        this.loadActualites();
        setTimeout(() => this.successMessage.set(''), 4000);
      },
      error: (error) => {
        this.error.set(error.error?.message || 'Erreur lors de la suppression');
        this.closeModals();
      }
    });
  }

  /**
   * Va Ã  une page spÃ©cifique
   */
  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      this.loadActualites();
    }
  }

  /**
   * GÃ¨re la sÃ©lection d'un fichier image
   */
  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.processImageFile(input.files?.[0]);
  }

  /**
   * GÃ¨re le drag & drop d'image
   */
  onImageDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.imageDragActive.set(false);
    this.processImageFile(event.dataTransfer?.files?.[0]);
  }

  /**
   * Traite le fichier image (validation + preview)
   */
  private processImageFile(file: File | undefined) {
    this.imageError.set('');
    
    if (!file) return;

    // Validation type
    if (!this.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      this.imageError.set('Format non supportÃ©. Utilisez JPG, PNG, GIF ou WebP.');
      return;
    }

    // Validation taille (5MB max)
    if (file.size > this.MAX_IMAGE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      this.imageError.set(`Le fichier est trop volumineux (${sizeMB}MB). Max: 5MB`);
      return;
    }

    // SuccÃ¨s - stocker et prÃ©visualiser
    this.imageFile.set(file);
    
    // CrÃ©er aperÃ§u
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview.set(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  /**
   * Supprime l'image sÃ©lectionnÃ©e
   */
  removeImage() {
    this.imageFile.set(null);
    this.imagePreview.set(null);
    this.imageError.set('');
    // RÃ©initialiser l'input
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (input) input.value = '';
  }

  /**
   * Formate la taille du fichier en KB/MB
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Retourne le chemin/URL de l'image
   * Ajoute le protocole http:// si absent
   */
  getImageUrl(imagePath: string | undefined): string {
    if (!imagePath) return '';
    
    // Si dÃ©jÃ  une URL complÃ¨te, retourner tel quel
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // Si chemin absolu (/uploads/...), ajouter le protocole et domaine
    if (imagePath.startsWith('/')) {
      return `http://localhost:8080${imagePath}`;
    }
    
    // Sinon (localhost:8080/uploads/...), ajouter le protocole
    return `http://${imagePath}`;
  }

  /**
   * Formate une date
   */
  formatDate(dateStr: string): string {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  }

  /**
   * Retourne le badge CSS pour le statut
   */
  getStatusBadgeClass(statut: OrganisationActualiteStatut): string {
    const classes: Record<OrganisationActualiteStatut, string> = {
      [OrganisationActualiteStatut.BROUILLON]: 'bg-slate-100 text-slate-800',
      [OrganisationActualiteStatut.SOUMIS]: 'bg-blue-100 text-blue-800',
      [OrganisationActualiteStatut.PUBLIE]: 'bg-green-100 text-green-800',
      [OrganisationActualiteStatut.REJETE]: 'bg-red-100 text-red-800',
      [OrganisationActualiteStatut.ARCHIVE]: 'bg-slate-200 text-slate-700'
    };
    return classes[statut];
  }

  /**
   * Retourne le texte du statut
   */
  getStatusText(statut: OrganisationActualiteStatut): string {
    const texts: Record<OrganisationActualiteStatut, string> = {
      [OrganisationActualiteStatut.BROUILLON]: 'Brouillon',
      [OrganisationActualiteStatut.SOUMIS]: 'Soumis',
      [OrganisationActualiteStatut.PUBLIE]: 'PubliÃ©',
      [OrganisationActualiteStatut.REJETE]: 'Rejet',
      [OrganisationActualiteStatut.ARCHIVE]: 'ArchivÃ©'
    };
    return texts[statut];
  }
}

