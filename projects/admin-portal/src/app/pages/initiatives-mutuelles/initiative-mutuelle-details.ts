import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InitiativeMutuelleService } from '../../services/initiative-mutuelle.service';
import { InitiativeDetail, InitiativeMutuelleDetail, FederationDetail, UnionDetail } from '../../models/mutuelle.models';

@Component({
  selector: 'app-initiative-mutuelle-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './initiative-mutuelle-details.html',
  styleUrls: ['./initiative-mutuelle-details.css']
})
export class InitiativeMutuelleDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private initiativeMutuelleService = inject(InitiativeMutuelleService);
  private cdr = inject(ChangeDetectorRef);

  initiative: InitiativeDetail | null = null;
  loading = false;
  error = '';
  initiativeType: string = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    const type = this.route.snapshot.queryParamMap.get('type');

    if (!id) {
      this.error = 'ID manquant';
      return;
    }

    if (!type || !['MUTUELLE', 'FEDERATION', 'UNION'].includes(type)) {
      this.error = 'Type invalide. Acceptés: MUTUELLE, FEDERATION, UNION';
      return;
    }

    this.initiativeType = type;
    this.loadInitiative(id, type);
  }

  loadInitiative(id: string, type: string) {
    this.loading = true;
    this.error = '';

    this.initiativeMutuelleService.getInitiativeMutuellById(id, type).subscribe({
      next: (data) => {
        this.initiative = data as InitiativeDetail;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des détails. ' + (err.message || '');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  isMutuelleType(): boolean {
    return this.initiativeType === 'MUTUELLE' && this.initiative !== null;
  }

  isFederationType(): boolean {
    return this.initiativeType === 'FEDERATION' && this.initiative !== null;
  }

  isUnionType(): boolean {
    return this.initiativeType === 'UNION' && this.initiative !== null;
  }

  get mutuelleMutuelle(): InitiativeMutuelleDetail {
    return this.initiative as InitiativeMutuelleDetail;
  }

  get mutuelleFederation(): FederationDetail {
    return this.initiative as FederationDetail;
  }

  get mutuelleUnion(): UnionDetail {
    return this.initiative as UnionDetail;
  }

  goToEdit() {
    if (this.initiative) {
      this.router.navigate(['/initiatives-mutuelles', this.initiative.id, 'edit'], {
        queryParams: { type: this.initiativeType }
      });
    }
  }

  goBack() {
    this.router.navigate(['/initiatives-mutuelles']);
  }

  getTypeLabel(type: string | undefined): string {
    if (!type) return '';
    const labels: { [key: string]: string } = {
      'MUTUELLE': 'Initiative Mutuelle',
      'FEDERATION': 'Fédération',
      'UNION': 'Union'
    };
    return labels[type] || type;
  }
}
