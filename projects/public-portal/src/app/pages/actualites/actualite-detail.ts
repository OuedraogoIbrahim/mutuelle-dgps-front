import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PublicActualitesService, PublicActualiteDTO } from '../../services/public-actualites.service';
import { SafePipe } from '../../pipes/safe.pipe';

@Component({
  selector: 'app-actualite-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, SafePipe],
  templateUrl: './actualite-detail.html',
  styleUrl: './actualite-detail.css'
})
export class ActualiteDetailComponent implements OnInit {
  private actualitesService = inject(PublicActualitesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  actualite = signal<PublicActualiteDTO | null>(null);
  loading = signal(true);
  error = signal('');
  relatedActualites = signal<PublicActualiteDTO[]>([]);

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadActualite(id);
      }
    });
  }

  loadActualite(id: string) {
    this.loading.set(true);
    this.error.set('');

    this.actualitesService.getActualiteById(id).subscribe({
      next: (actualite) => {
        this.actualite.set(actualite);
        this.loadRelatedActualites(actualite.mutuelleId);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('ActualitÃ© non trouvÃ©e');
        this.loading.set(false);
      }
    });
  }

  loadRelatedActualites(mutuelleId: string) {
    this.actualitesService.getActualitesByMutuelle(mutuelleId, 0, 3).subscribe({
      next: (response) => {
        // Filtrer pour exclure l'actualitÃ© courante
        const related = response.content.filter(a => a.id !== this.actualite()?.id);
        this.relatedActualites.set(related.slice(0, 2));
      },
      error: (err) => {
      }
    });
  }

  goBack() {
    this.router.navigate(['/actualites']);
  }
}

