import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { RoleService } from '../../services/role.service';
import { AuthService } from '../../services/auth.service';
import { Role, CreateRoleDto, UpdateRoleDto } from '../../models/role.models';
import { SuccessModalComponent } from '../../components/success-modal/success-modal.component';

@Component({
    selector: 'app-role-form',
    templateUrl: './role-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, SuccessModalComponent]
})
export class RoleFormComponent implements OnInit {
    roleForm: FormGroup;
    loading = false;
    saving = false;
    showSuccessModal = false;
    successMessage = '';
    error = '';
    isEditMode = false;
    roleId: string | null = null;
    currentUser: any = null;

    private fb = inject(FormBuilder);
    private roleService = inject(RoleService);
    private authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);

    constructor() {
        this.roleForm = this.fb.group({
            nom: ['', Validators.required],
            description: ['', Validators.required]
        });
    }

    ngOnInit() {
        // Load current user
        this.authService.currentUser$.subscribe(user => {
            this.currentUser = user;
        });

        // Check if we're in edit mode
        this.roleId = this.route.snapshot.paramMap.get('id');
        if (this.roleId) {
            this.isEditMode = true;
            this.loadRole(this.roleId);
        }
    }

    loadRole(id: string) {
        this.loading = true;
        this.error = '';
        
        this.roleService.getRoleById(id).subscribe({
            next: (role: Role) => {
                this.roleForm.patchValue({
                    nom: role.nom,
                    description: role.description
                });
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                this.error = err.error?.message || 'Impossible de charger le rÃ´le.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.roleForm.invalid) {
            this.roleForm.markAllAsTouched();
            return;
        }

        const formValue = this.roleForm.value;
        
        if (this.isEditMode && this.roleId) {
            // Mode Ã©dition
            const updateDto: UpdateRoleDto = {
                nom: formValue.nom,
                description: formValue.description
            };

            this.roleService.updateRole(this.roleId, updateDto).subscribe({
                next: () => {
                    this.saving = false;
                    this.successMessage = 'RÃ´le modifiÃ© avec succÃ¨s';
                    this.cdr.detectChanges();
                    setTimeout(() => {
                        this.showSuccessModal = true;
                        this.cdr.detectChanges();
                    }, 100);
                },
                error: (err: any) => {
                    this.error = err.error?.message || 'Erreur lors de la modification du rÃ´le.';
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        } else {
            // Mode crÃ©ation
            const createDto: CreateRoleDto = {
                nom: formValue.nom,
                description: formValue.description
            };

            this.roleService.createRole(createDto).subscribe({
                next: () => {
                    this.saving = false;
                    this.successMessage = 'RÃ´le crÃ©Ã© avec succÃ¨s';
                    this.cdr.detectChanges();
                    setTimeout(() => {
                        this.showSuccessModal = true;
                        this.cdr.detectChanges();
                    }, 100);
                },
                error: (err: any) => {
                    this.error = err.error?.message || 'Erreur lors de la crÃ©ation du rÃ´le.';
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/roles']);
    }

    closeSuccessModal() {
        this.showSuccessModal = false;
        this.router.navigate(['/roles']);
    }

    get f() {
        return this.roleForm.controls;
    }
}

