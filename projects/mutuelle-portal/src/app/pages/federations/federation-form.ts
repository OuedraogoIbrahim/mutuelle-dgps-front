import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FederationService, Federation } from '@mutuelle/core';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-federation-form',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  templateUrl: './federation-form.html',
  styleUrl: './federation-form.css'
})
export class FederationForm implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private federationService = inject(FederationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  form!: FormGroup;
  isEditing = false;
  loading = false;
  currentFederation: Federation | null = null;

  statuts = ['ACTIVE', 'SUSPENDUE', 'DISSOUTE'];

  ngOnInit() {
    this.initializeForm();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEditing = true;
      this.loadFederation(id);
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
      adresse: [''],
      siege: [''],
      telephone: [''],
      email: ['', Validators.email],
      statut: ['ACTIVE', Validators.required],
      dateCreation: [new Date().toISOString().split('T')[0], Validators.required],
      dateAgrement: [''],
      description: ['']
    });
  }

  loadFederation(id: string) {
    this.loading = true;
    this.federationService.getById(id).subscribe(federation => {
      if (federation) {
        this.currentFederation = federation;
        this.form.patchValue({
          code: federation.code,
          nom: federation.nom,
          sigle: federation.sigle,
          adresse: federation.adresse,
          siege: federation.siege,
          telephone: federation.telephone,
          email: federation.email,
          statut: federation.statut,
          dateCreation: federation.dateCreation,
          dateAgrement: federation.dateAgrement,
          description: federation.description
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

    if (this.isEditing && this.currentFederation) {
      this.federationService.update(this.currentFederation.id, formValue).subscribe(
        result => {
          this.loading = false;
          this.router.navigate(['/federations']);
        },
        error => {
          this.loading = false;
        }
      );
    } else {
      this.federationService.create(formValue).subscribe(
        result => {
          this.loading = false;
          this.router.navigate(['/federations']);
        },
        error => {
          this.loading = false;
        }
      );
    }
  }

  goBack() {
    this.router.navigate(['/federations']);
  }
}
