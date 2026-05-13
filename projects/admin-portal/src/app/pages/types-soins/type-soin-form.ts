import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { TypeSoinService } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-type-soin-form',
    templateUrl: './type-soin-form.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink]
})
export class TypeSoinFormComponent implements OnInit {
    formData: any = {
        code: '',
        libelle: '',
        description: '',
        ordre: 1,
        active: true
    };

    isEditMode = false;
    typeId: string | null = null;
    loading = false;

    private typeService = inject(TypeSoinService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    ngOnInit() {
        this.typeId = this.route.snapshot.paramMap.get('id');
        if (this.typeId) {
            this.isEditMode = true;
            this.loadType();
        }
    }

    loadType() {
        if (!this.typeId) return;

        this.loading = true;
        this.typeService.getById(this.typeId).subscribe({
            next: (data: any) => {
                this.formData = {
                    code: data.code,
                    libelle: data.libelle,
                    description: data.description || '',
                    ordre: data.ordre,
                    active: data.active
                };
                this.loading = false;
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement du type de soin');
                this.loading = false;
                this.router.navigate(['/types-soins']);
            }
        });
    }

    save() {
        if (!this.formData.code || !this.formData.libelle) {
            this.notificationService.error('Veuillez remplir tous les champs requis');
            return;
        }

        this.loading = true;

        if (this.isEditMode && this.typeId) {
            this.typeService.update(this.typeId, this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Type de soin modifiÃ© avec succÃ¨s');
                    this.router.navigate(['/types-soins']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la modification');
                    this.loading = false;
                }
            });
        } else {
            this.typeService.create(this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Type de soin crÃ©Ã© avec succÃ¨s');
                    this.router.navigate(['/types-soins']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la crÃ©ation');
                    this.loading = false;
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/types-soins']);
    }
}

