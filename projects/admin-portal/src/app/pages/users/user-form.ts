import { Component, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { RoleService } from '../../services/role.service';
import { MutuelleService } from '../../services/mutuelle.service';
import { CentreSanteService } from '../../services/centre-sante.service';
import { UnionService } from '../../services/union.service';
import { FederationService } from '../../services/federation.service';
import { StructureAccompagnementService } from '../../services/structure-accompagnement.service';
import { User, CreateUserDto, UpdateUserDto } from '../../models/user.models';
import { Role } from '../../models/role.models';
import { Mutuelle } from '../../models/mutuelle.models';
import { CentreSante } from '../../models/centre-sante.models';
import { NotificationService } from 'ui-kit';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'app-user-form',
    templateUrl: './user-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink]
})
export class UserFormComponent implements OnInit {
    userForm: FormGroup;
    roles: Role[] = [];
    mutuelles: Mutuelle[] = [];
    centresSante: CentreSante[] = [];
    unions: any[] = [];
    federations: any[] = [];
    structuresAppui: any[] = [];
    loading = false;
    saving = false;
    error = '';
    isEditMode = false;
    userId: string | null = null;
    showMutuelleSelect = false;
    showCentreSanteSelect = false;
    showUnionSelect = false;
    showFederationSelect = false;
    showStructureAppuiSelect = false;

    // Signaux de recherche pour selects saisissables
    searchMutuelle = signal('');
    searchCentre = signal('');
    searchUnion = signal('');
    searchFederation = signal('');
    searchStructureAppui = signal('');
    showMutuelleDropdown = signal(false);
    showCentreDropdown = signal(false);
    showUnionDropdown = signal(false);
    showFederationDropdown = signal(false);
    showStructureAppuiDropdown = signal(false);

    private fb = inject(FormBuilder);
    private userService = inject(UserService);
    private roleService = inject(RoleService);
    private mutuelleService = inject(MutuelleService);
    private centreSanteService = inject(CentreSanteService);
    private unionService = inject(UnionService);
    private federationService = inject(FederationService);
    private structureAccompagnementService = inject(StructureAccompagnementService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    constructor() {
        this.userForm = this.fb.group({
            nom: ['', Validators.required],
            prenom: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            username: ['', Validators.required],
            telephone: ['', Validators.required],
            roleId: ['', Validators.required],
            mutuelleId: [''],
            centreSanteId: [''],
            unionId: [''],
            federationId: [''],
            structureAppuiId: [''],
            statut: ['ACTIF']
        });
    }

    ngOnInit() {
        // Ã‰couter les changements de rÃ´le
        this.userForm.get('roleId')?.valueChanges.subscribe(roleId => {
            this.onRoleChange(roleId);
        });

        // Check if we're in edit mode
        this.userId = this.route.snapshot.paramMap.get('id');
        
        // Charger toutes les listes d'abord
        forkJoin({
            roles: this.roleService.getAllRoles(),
            mutuelles: this.mutuelleService.getAllMutuelles(),
            centresSante: this.centreSanteService.getCentresSante(0, 1000, 'nom'),
            unions: this.unionService.getAllUnions(0, 1000),
            federations: this.federationService.getAllFederations(0, 1000),
            structuresAppui: this.structureAccompagnementService.getStructures(0, 1000)
        }).subscribe({
            next: (responses: any) => {
                // Remplir les listes avec les donnÃ©es chargÃ©es
                this.roles = responses.roles;
                this.mutuelles = responses.mutuelles;
                this.centresSante = responses.centresSante.content;
                this.unions = responses.unions.content || responses.unions;
                this.federations = responses.federations.content || responses.federations;
                this.structuresAppui = responses.structuresAppui.content || responses.structuresAppui;
                
                
                // Maintenant charger l'utilisateur si en mode Ã©dition
                if (this.userId && this.userId !== 'new') {
                    this.isEditMode = true;
                    this.loadUser(this.userId);
                } else {
                    this.loading = false;
                }
                
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                this.error = 'Impossible de charger les donnÃ©es. Veuillez rÃ©essayer.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    loadRoles() {
        this.roleService.getAllRoles().subscribe({
            next: (roles) => {
                this.roles = roles;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger les rÃ´les.';
                this.cdr.detectChanges();
            }
        });
    }

    loadMutuelles() {
        this.mutuelleService.getAllMutuelles().subscribe({
            next: (mutuelles) => {
                this.mutuelles = mutuelles;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.cdr.detectChanges();
            }
        });
    }

    loadCentresSante() {
        this.centreSanteService.getCentresSante(0, 1000, 'nom').subscribe({
            next: (response) => {
                this.centresSante = response.content;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.cdr.detectChanges();
            }
        });
    }

    loadUnions() {
        this.unionService.getAllUnions(0, 1000).subscribe({
            next: (response: any) => {
                this.unions = response.content || response;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                this.cdr.detectChanges();
            }
        });
    }

    loadFederations() {
        this.federationService.getAllFederations(0, 1000).subscribe({
            next: (response: any) => {
                this.federations = response.content || response;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                this.cdr.detectChanges();
            }
        });
    }

    loadStructuresAppui() {
        this.structureAccompagnementService.getStructures(0, 1000).subscribe({
            next: (response: any) => {
                this.structuresAppui = response.content || response;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                this.cdr.detectChanges();
            }
        });
    }

    onRoleChange(roleId: string) {
        const selectedRole = this.roles.find(r => r.id === roleId);
        const roleName = selectedRole?.nom?.toLowerCase() || '';
        
        // Reset all visibility to false
        this.showMutuelleSelect = false;
        this.showCentreSanteSelect = false;
        this.showUnionSelect = false;
        this.showFederationSelect = false;
        this.showStructureAppuiSelect = false;
        
        // Afficher le select mutuelle si le rÃ´le contient "mutuelle"
        this.showMutuelleSelect = roleName.includes('mutuelle');
        
        // Afficher le select centre de santÃ© si le rÃ´le est AGENT_CENTRE
        this.showCentreSanteSelect = roleName.includes('agent_centre') || roleName.includes('agent centre');
        
        // Afficher le select union si le rÃ´le contient "union"
        this.showUnionSelect = roleName.includes('union');
        
        // Afficher le select fÃ©dÃ©ration si le rÃ´le contient "federation"
        this.showFederationSelect = roleName.includes('federation');
        
        // Afficher le select structure d'appui si le rÃ´le contient "structure_appui" ou "appui"
        this.showStructureAppuiSelect = roleName.includes('structure_appui') || roleName.includes('appui');
        
        // GÃ©rer les validateurs pour mutuelle
        const mutuelleControl = this.userForm.get('mutuelleId');
        if (this.showMutuelleSelect) {
            mutuelleControl?.setValidators([Validators.required]);
        } else {
            mutuelleControl?.clearValidators();
            mutuelleControl?.setValue('');
        }
        mutuelleControl?.updateValueAndValidity();
        
        // GÃ©rer les validateurs pour centre de santÃ©
        const centreSanteControl = this.userForm.get('centreSanteId');
        if (this.showCentreSanteSelect) {
            centreSanteControl?.setValidators([Validators.required]);
        } else {
            centreSanteControl?.clearValidators();
            centreSanteControl?.setValue('');
        }
        centreSanteControl?.updateValueAndValidity();
        
        // GÃ©rer les validateurs pour union
        const unionControl = this.userForm.get('unionId');
        if (this.showUnionSelect) {
            unionControl?.setValidators([Validators.required]);
        } else {
            unionControl?.clearValidators();
            unionControl?.setValue('');
        }
        unionControl?.updateValueAndValidity();
        
        // GÃ©rer les validateurs pour fÃ©dÃ©ration
        const federationControl = this.userForm.get('federationId');
        if (this.showFederationSelect) {
            federationControl?.setValidators([Validators.required]);
        } else {
            federationControl?.clearValidators();
            federationControl?.setValue('');
        }
        federationControl?.updateValueAndValidity();
        
        // GÃ©rer les validateurs pour structure d'appui
        const structureControl = this.userForm.get('structureAppuiId');
        if (this.showStructureAppuiSelect) {
            structureControl?.setValidators([Validators.required]);
        } else {
            structureControl?.clearValidators();
            structureControl?.setValue('');
        }
        structureControl?.updateValueAndValidity();
        
        this.cdr.detectChanges();
    }

    loadUser(id: string) {
        this.loading = true;
        this.userService.getUserById(id).subscribe({
            next: (user) => {
                this.userForm.patchValue({
                    nom: user.nom,
                    prenom: user.prenom,
                    email: user.email,
                    username: user.username,
                    telephone: user.telephone,
                    roleId: user.role.id,
                    mutuelleId: user.mutuelleId || '',
                    centreSanteId: user.centreSanteId || '',
                    unionId: user.unionId || '',
                    federationId: user.federationId || '',
                    structureAppuiId: user.structureAppuiId || '',
                    statut: user.statut
                });
                // DÃ©clencher onRoleChange aprÃ¨s avoir chargÃ© les donnÃ©es
                this.onRoleChange(user.role.id);
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger l\'utilisateur.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.userForm.invalid) {
            this.userForm.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.error = '';
        this.cdr.detectChanges();

        const formValue = this.userForm.value;

        if (this.isEditMode && this.userId) {
            // Mode Ã©dition
            const updateData: UpdateUserDto = {
                nom: formValue.nom,
                prenom: formValue.prenom,
                email: formValue.email,
                username: formValue.username,
                telephone: formValue.telephone,
                role: {
                    id: formValue.roleId
                }
            };

            // Ajouter mutuelleId si le champ est visible et rempli
            if (this.showMutuelleSelect && formValue.mutuelleId) {
                updateData.mutuelleId = formValue.mutuelleId;
            }

            // Ajouter centreSanteId si le champ est visible et rempli
            if (this.showCentreSanteSelect && formValue.centreSanteId) {
                updateData.centreSanteId = formValue.centreSanteId;
            }

            // Ajouter unionId si le champ est visible et rempli
            if (this.showUnionSelect && formValue.unionId) {
                updateData.unionId = formValue.unionId;
            }

            // Ajouter federationId si le champ est visible et rempli
            if (this.showFederationSelect && formValue.federationId) {
                updateData.federationId = formValue.federationId;
            }

            // Ajouter structureAppuiId si le champ est visible et rempli
            if (this.showStructureAppuiSelect && formValue.structureAppuiId) {
                updateData.structureAppuiId = formValue.structureAppuiId;
            }


            this.userService.updateUser(this.userId, updateData).subscribe({
                next: () => {
                    this.saving = false;
                    this.notificationService.success('Utilisateur modifiÃ© avec succÃ¨s');
                    setTimeout(() => {
                        this.router.navigate(['/users']);
                    }, 1000);
                },
                error: (err) => {
                    this.error = err.error?.message || 'Impossible de modifier l\'utilisateur.';
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        } else {
            // Mode crÃ©ation
            const createData: any = {
                nom: formValue.nom,
                prenom: formValue.prenom,
                email: formValue.email,
                username: formValue.username,
                telephone: formValue.telephone,
                role: {
                    id: formValue.roleId
                },
                statut: formValue.statut
            };

            // Ajouter mutuelleId si le champ est visible et rempli
            if (this.showMutuelleSelect && formValue.mutuelleId) {
                createData.mutuelleId = formValue.mutuelleId;
            }

            // Ajouter centreSanteId si le champ est visible et rempli
            if (this.showCentreSanteSelect && formValue.centreSanteId) {
                createData.centreSanteId = formValue.centreSanteId;
            }

            // Ajouter unionId si le champ est visible et rempli
            if (this.showUnionSelect && formValue.unionId) {
                createData.unionId = formValue.unionId;
            }

            // Ajouter federationId si le champ est visible et rempli
            if (this.showFederationSelect && formValue.federationId) {
                createData.federationId = formValue.federationId;
            }

            // Ajouter structureAppuiId si le champ est visible et rempli
            if (this.showStructureAppuiSelect && formValue.structureAppuiId) {
                createData.structureAppuiId = formValue.structureAppuiId;
            }

            this.userService.createUser(createData).subscribe({
                next: () => {
                    this.saving = false;
                    this.notificationService.success('Utilisateur crÃ©Ã© avec succÃ¨s');
                    setTimeout(() => {
                        this.router.navigate(['/users']);
                    }, 1000);
                },
                error: (err) => {
                    this.error = err.error?.message || 'Impossible de crÃ©er l\'utilisateur.';
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/users']);
    }

    get f() {
        return this.userForm.controls;
    }

    // MÃ©thodes pour les selects saisissables
    get filteredMutuelles(): Mutuelle[] {
        const search = this.searchMutuelle().toLowerCase();
        if (!search) return this.mutuelles;
        return this.mutuelles.filter(m => 
            m.nom?.toLowerCase().includes(search)
        );
    }

    get filteredCentres(): CentreSante[] {
        const search = this.searchCentre().toLowerCase();
        if (!search) return this.centresSante;
        return this.centresSante.filter(c => 
            c.nom?.toLowerCase().includes(search)
        );
    }

    get filteredUnions(): any[] {
        const search = this.searchUnion().toLowerCase();
        if (!search) return this.unions;
        return this.unions.filter(u => 
            u.intitule?.toLowerCase().includes(search)
        );
    }

    get filteredFederations(): any[] {
        const search = this.searchFederation().toLowerCase();
        if (!search) return this.federations;
        return this.federations.filter(f => 
            f.nom?.toLowerCase().includes(search)
        );
    }

    get filteredStructuresAppui(): any[] {
        const search = this.searchStructureAppui().toLowerCase();
        if (!search) return this.structuresAppui;
        return this.structuresAppui.filter(s => 
            s.sigle?.toLowerCase().includes(search)
        );
    }

    selectMutuelle(mutuelle: Mutuelle): void {
        this.userForm.patchValue({ mutuelleId: mutuelle.id });
        this.showMutuelleDropdown.set(false);
        this.searchMutuelle.set('');
        this.cdr.detectChanges();
    }

    selectCentre(centre: CentreSante): void {
        this.userForm.patchValue({ centreSanteId: centre.id });
        this.showCentreDropdown.set(false);
        this.searchCentre.set('');
        this.cdr.detectChanges();
    }

    selectUnion(union: any): void {
        this.userForm.patchValue({ unionId: union.id });
        this.showUnionDropdown.set(false);
        this.searchUnion.set('');
        this.cdr.detectChanges();
    }

    selectFederation(federation: any): void {
        this.userForm.patchValue({ federationId: federation.id });
        this.showFederationDropdown.set(false);
        this.searchFederation.set('');
        this.cdr.detectChanges();
    }

    selectStructureAppui(structure: any): void {
        this.userForm.patchValue({ structureAppuiId: structure.id });
        this.showStructureAppuiDropdown.set(false);
        this.searchStructureAppui.set('');
        this.cdr.detectChanges();
    }

    toggleMutuelleDropdown(): void {
        this.showMutuelleDropdown.set(!this.showMutuelleDropdown());
        if (this.showMutuelleDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-mutuelle-user');
                input?.focus();
            }, 100);
        }
    }

    toggleCentreDropdown(): void {
        this.showCentreDropdown.set(!this.showCentreDropdown());
        if (this.showCentreDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-centre-user');
                input?.focus();
            }, 100);
        }
    }

    toggleUnionDropdown(): void {
        this.showUnionDropdown.set(!this.showUnionDropdown());
        if (this.showUnionDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-union-user');
                input?.focus();
            }, 100);
        }
    }

    toggleFederationDropdown(): void {
        this.showFederationDropdown.set(!this.showFederationDropdown());
        if (this.showFederationDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-federation-user');
                input?.focus();
            }, 100);
        }
    }

    toggleStructureAppuiDropdown(): void {
        this.showStructureAppuiDropdown.set(!this.showStructureAppuiDropdown());
        if (this.showStructureAppuiDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-structure-user');
                input?.focus();
            }, 100);
        }
    }

    clearMutuelle(): void {
        this.userForm.patchValue({ mutuelleId: '' });
        this.searchMutuelle.set('');
        this.cdr.detectChanges();
    }

    clearCentre(): void {
        this.userForm.patchValue({ centreSanteId: '' });
        this.searchCentre.set('');
        this.cdr.detectChanges();
    }

    clearUnion(): void {
        this.userForm.patchValue({ unionId: '' });
        this.searchUnion.set('');
        this.cdr.detectChanges();
    }

    clearFederation(): void {
        this.userForm.patchValue({ federationId: '' });
        this.searchFederation.set('');
        this.cdr.detectChanges();
    }

    clearStructureAppui(): void {
        this.userForm.patchValue({ structureAppuiId: '' });
        this.searchStructureAppui.set('');
        this.cdr.detectChanges();
    }

    getSelectedMutuelle(): Mutuelle | undefined {
        const id = this.userForm.get('mutuelleId')?.value;
        if (!id) return undefined;
        return this.mutuelles.find(m => m.id === id);
    }

    getSelectedCentre(): CentreSante | undefined {
        const id = this.userForm.get('centreSanteId')?.value;
        if (!id) return undefined;
        return this.centresSante.find(c => c.id === id);
    }

    getSelectedUnion(): any | undefined {
        const id = this.userForm.get('unionId')?.value;
        if (!id) return undefined;
        return this.unions.find(u => u.id === id);
    }

    getSelectedFederation(): any | undefined {
        const id = this.userForm.get('federationId')?.value;
        if (!id) return undefined;
        return this.federations.find(f => f.id === id);
    }

    getSelectedStructureAppui(): any | undefined {
        const id = this.userForm.get('structureAppuiId')?.value;
        if (!id) return undefined;
        return this.structuresAppui.find(s => s.id === id);
    }
}

