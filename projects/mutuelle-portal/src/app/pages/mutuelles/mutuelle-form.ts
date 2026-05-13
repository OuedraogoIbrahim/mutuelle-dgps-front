import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MutuelleService, UnionService, Mutuelle, Union } from '@mutuelle/core';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-mutuelle-form',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  templateUrl: './mutuelle-form.html',
  styleUrl: './mutuelle-form.css'
})
export class MutuelleForm implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private mutuelleService = inject(MutuelleService);
  private unionService = inject(UnionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  form!: FormGroup;
  isEditing = false;
  loading = false;
  currentMutuelle: Mutuelle | null = null;
  unions$ = this.unionService.getAll();

  typeMutuelles = ['COMMUNAUTAIRE', 'PROFESSIONNELLE', 'MIXTE'];
  statuts = ['ACTIVE', 'SUSPENDUE', 'DISSOUTE'];

  ngOnInit() {
    this.initializeForm();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEditing = true;
      this.loadMutuelle(id);
    }
  }

  ngAfterViewInit() {
    createIcons({ icons });
  }

  initializeForm() {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
      nom: ['', [Validators.required, Validators.minLength(3)]],
      sigle: [''],
      typeMutuelle: ['COMMUNAUTAIRE', Validators.required],
      unionId: [''],
      mutuelleParenteId: [''],
      adresse: [''],
      siege: [''],
      telephone: [''],
      email: ['', Validators.email],
      siteWeb: [''],
      statut: ['ACTIVE', Validators.required],
      dateCreation: [new Date().toISOString().split('T')[0], Validators.required],
      dateAgrement: [''],
      numeroAgrement: [''],
      populationCible: [''],
      description: ['']
    });
  }

  loadMutuelle(id: string) {
    this.loading = true;
    this.mutuelleService.getById(id).subscribe(mutuelle => {
      if (mutuelle) {
        this.currentMutuelle = mutuelle;
        this.form.patchValue({
          code: mutuelle.code,
          nom: mutuelle.nom,
          sigle: mutuelle.sigle,
          typeMutuelle: mutuelle.typeMutuelle,
          unionId: mutuelle.unionId,
          mutuelleParenteId: mutuelle.mutuelleParenteId,
          adresse: mutuelle.adresse,
          siege: mutuelle.siege,
          telephone: mutuelle.telephone,
          email: mutuelle.email,
          siteWeb: mutuelle.siteWeb,
          statut: mutuelle.statut,
          dateCreation: mutuelle.dateCreation,
          dateAgrement: mutuelle.dateAgrement,
          numeroAgrement: mutuelle.numeroAgrement,
          populationCible: mutuelle.populationCible,
          description: mutuelle.description
        });
      }
      this.loading = false;
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.loading = true;
    const formValue = this.form.value;

    if (this.isEditing && this.currentMutuelle) {
      this.mutuelleService.update(this.currentMutuelle.id, formValue).subscribe(
        result => {
          this.loading = false;
          this.router.navigate(['/mutuelles']);
        },
        error => {
          this.loading = false;
        }
      );
    } else {
      this.mutuelleService.create(formValue).subscribe(
        result => {
          this.loading = false;
          this.router.navigate(['/mutuelles']);
        },
        error => {
          this.loading = false;
        }
      );
    }
  }

  goBack() {
    this.router.navigate(['/mutuelles']);
  }
}
