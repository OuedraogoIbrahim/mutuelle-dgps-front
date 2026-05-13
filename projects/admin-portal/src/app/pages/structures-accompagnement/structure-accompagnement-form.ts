import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { StructureAccompagnementService } from '../../services/structure-accompagnement.service';
import { CreateStructureAccompagnementDto, UpdateStructureAccompagnementDto } from '../../models/structure-accompagnement.models';

@Component({
  selector: 'app-structure-accompagnement-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './structure-accompagnement-form.html'
})
export class StructureAccompagnementFormComponent implements OnInit {
  private structureService = inject(StructureAccompagnementService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);

  isEditMode = false;
  loading = false;
  structureId: string | null = null;

  formData: CreateStructureAccompagnementDto = {
    raisonSociale: '',
    sigle: '',
    telephone: '',
    adresse: '',
    mail: '',
    nomResponsable: '',
    prenomResponsable: '',
    telephoneResponsable: ''
  };

  ngOnInit() {
    this.structureId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.structureId;

    if (this.isEditMode && this.structureId) {
      this.loadStructure(this.structureId);
    }
  }

  loadStructure(id: string) {
    this.loading = true;
    this.structureService.getStructureById(id).subscribe({
      next: (structure) => {
        this.formData = {
          raisonSociale: structure.raisonSociale,
          sigle: structure.sigle,
          telephone: structure.telephone,
          adresse: structure.adresse,
          mail: structure.mail,
          nomResponsable: structure.nomResponsable || '',
          prenomResponsable: structure.prenomResponsable || '',
          telephoneResponsable: structure.telephoneResponsable || ''
        };
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.notificationService.error('Impossible de charger la structure');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit() {
    
    if (this.isEditMode && this.structureId) {
      this.updateStructure();
    } else {
      this.createStructure();
    }
  }

  createStructure() {
    this.loading = true;
    this.structureService.createStructure(this.formData).subscribe({
      next: (structure) => {
        this.notificationService.success('Structure crÃ©Ã©e avec succÃ¨s');
        this.router.navigate(['/structures-accompagnement']);
      },
      error: (err) => {
        this.notificationService.error(err.error?.message || 'Erreur lors de la crÃ©ation');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  updateStructure() {
    if (!this.structureId) return;
    
    this.loading = true;
    const updateDto: UpdateStructureAccompagnementDto = this.formData;
    
    this.structureService.updateStructure(this.structureId, updateDto).subscribe({
      next: (structure) => {
        this.notificationService.success('Structure mise Ã  jour avec succÃ¨s');
        this.router.navigate(['/structures-accompagnement', this.structureId]);
      },
      error: (err) => {
        this.notificationService.error(err.error?.message || 'Erreur lors de la mise Ã  jour');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}

