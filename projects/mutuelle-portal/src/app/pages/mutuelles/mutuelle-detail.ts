import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MutuelleService, Mutuelle } from '@mutuelle/core';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-mutuelle-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './mutuelle-detail.html',
  styleUrl: './mutuelle-detail.css'
})
export class MutuelleDetail implements OnInit, AfterViewInit {
  private mutuelleService = inject(MutuelleService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  mutuelle: Mutuelle | null = null;
  loading = false;
  activeTab = 'infos'; // infos, conventions, prestations

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadMutuelle(id);
    }
  }

  ngAfterViewInit() {
    createIcons({ icons });
  }

  loadMutuelle(id: string) {
    this.loading = true;
    this.mutuelleService.getById(id).subscribe(mutuelle => {
      this.mutuelle = mutuelle || null;
      this.loading = false;
    });
  }

  editMutuelle() {
    if (this.mutuelle) {
      this.router.navigate(['/mutuelles', this.mutuelle.id, 'edit']);
    }
  }

  goBack() {
    this.router.navigate(['/mutuelles']);
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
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
