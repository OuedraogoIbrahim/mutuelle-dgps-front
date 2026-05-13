import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicActualitesService, PublicActualiteDTO } from '../../services/public-actualites.service';

@Component({
  selector: 'app-actualites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './actualites.html',
  styleUrl: './actualites.css',
})
export class Actualites implements OnInit {
  private actualitesService = inject(PublicActualitesService);

  articles = signal<PublicActualiteDTO[]>([]);
  loading = signal(true);
  error = signal('');
  page = signal(0);
  pageSize = signal(6);
  totalPages = signal(0);

  ngOnInit() {
    this.loadActualites();
  }

  loadActualites() {
    this.loading.set(true);
    this.error.set('');

    this.actualitesService.getActualites(this.page(), this.pageSize()).subscribe({
      next: (response) => {
        this.articles.set(response.content);
        this.totalPages.set(response.page.totalPages);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors du chargement des actualitÃ©s');
        this.loading.set(false);
      }
    });
  }

  onPageChange(newPage: number) {
    if (newPage >= 0 && newPage < this.totalPages()) {
      this.page.set(newPage);
      this.loadActualites();
      // Scroll vers le haut
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
