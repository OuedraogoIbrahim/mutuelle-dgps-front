import { Component, OnInit, AfterViewInit, inject, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { ActeMedical, TYPE_ACTE_LABELS, STATUT_ACTE_LABELS } from '../../models/acte-medical.models';

@Component({
  selector: 'app-acte-medical-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './acte-medical-detail.html'
})
export class ActeMedicalDetailComponent implements OnInit, AfterViewInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private acteMedicalService = inject(ActeMedicalService);

  acteMedical = signal<ActeMedical | null>(null);
  isLoading = signal(true);
  errorMessage = signal<string | null>(null);

  getTypeActeLabel = (type: string) => TYPE_ACTE_LABELS[type as keyof typeof TYPE_ACTE_LABELS] || type;
  getStatutLabel = (statut: string) => STATUT_ACTE_LABELS[statut as keyof typeof STATUT_ACTE_LABELS] || statut;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadActeMedical(id);
    } else {
      this.router.navigate(['/actes-medicaux']);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  loadActeMedical(id: string): void {
    this.isLoading.set(true);
    const type = this.route.snapshot.queryParamMap.get('type');
    
    if (type === 'payes') {
      this.acteMedicalService.getActeMedicalPayeParBeneficiaire(id).subscribe({
        next: (acte: any) => {
          this.acteMedical.set(acte);
          this.isLoading.set(false);
          setTimeout(() => createIcons({ icons }), 50);
        },
        error: (error: any) => {
          this.errorMessage.set('Impossible de charger les détails de l\'acte médical');
          this.isLoading.set(false);
        }
      });
    } else {
      this.acteMedicalService.getActeMedical(id).subscribe({
        next: (acte: any) => {
          this.acteMedical.set(acte);
          this.isLoading.set(false);
          setTimeout(() => createIcons({ icons }), 50);
        },
        error: (error: any) => {
          this.errorMessage.set('Impossible de charger les détails de l\'acte médical');
          this.isLoading.set(false);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/actes-medicaux']);
  }

  getStatutBadgeClass(statut: string): string {
    const classes: Record<string, string> = {
      'EN_ATTENTE': 'bg-amber-100 text-amber-800',
      'VALIDE': 'bg-green-100 text-green-800',
      'REJETE': 'bg-red-100 text-red-800',
      'REMBOURSE': 'bg-blue-100 text-blue-800'
    };
    return classes[statut] || 'bg-slate-100 text-slate-600';
  }
}
