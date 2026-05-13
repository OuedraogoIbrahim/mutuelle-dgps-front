import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from './auth';
import {
  PersonneACharge,
  CreatePersonneAChargeRequest,
  UpdatePersonneAChargeRequest,
  PagedPersonnesAChargeResponse
} from '../models/personne-a-charge.model';

@Injectable({
  providedIn: 'root'
})
export class PersonneAChargeService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);
  
  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/personnes-a-charge`;
  }

  getPersonnesACharge(
    page: number = 0,
    size: number = 20,
    sort: string = 'createdAt,desc',
    adherentId?: string,
    statut?: string,
    nom?: string,
    prenom?: string
  ): Observable<PagedPersonnesAChargeResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    if (adherentId) params = params.set('adherentId', adherentId);
    if (statut) params = params.set('statut', statut);
    if (nom) params = params.set('nom', nom);
    if (prenom) params = params.set('prenom', prenom);

    return this.http.get<PagedPersonnesAChargeResponse>(this.baseUrl, { params });
  }

  getPersonneACharge(id: string): Observable<PersonneACharge> {
    return this.http.get<PersonneACharge>(`${this.baseUrl}/${id}`);
  }

  createPersonneACharge(data: CreatePersonneAChargeRequest): Observable<PersonneACharge> {
    const formData = new FormData();
    
    // Créer l'objet JSON avec tous les champs
    const personneData: any = {
      adherentId: data.adherentId,
      nom: data.nom,
      prenom: data.prenom,
      sexe: data.sexe,
      lienParente: data.lienParente
    };
    
    // Ajouter les champs optionnels s'ils existent
    if (data.localiteId) personneData.localiteId = data.localiteId;
    if (data.situationMatrimoniale) personneData.situationMatrimoniale = data.situationMatrimoniale;
    if (data.lieuNaissance) personneData.lieuNaissance = data.lieuNaissance;
    if (data.dateNaissance) personneData.dateNaissance = data.dateNaissance;
    if (data.dateAdhesion) personneData.dateAdhesion = data.dateAdhesion;
    if (data.adresse) personneData.adresse = data.adresse;
    if (data.telephone) personneData.telephone = data.telephone;
    if (data.email) personneData.email = data.email;
    if (data.fonction) personneData.fonction = data.fonction;
    if (data.parrainId) personneData.parrainId = data.parrainId;
    
    // Ajouter les 2 parts au FormData
    formData.append('data', new Blob([JSON.stringify(personneData)], { type: 'application/json' }));
    formData.append('photo', data.photo);

    return this.http.post<PersonneACharge>(this.baseUrl, formData);
  }

  updatePersonneACharge(id: string, data: UpdatePersonneAChargeRequest): Observable<PersonneACharge> {
    const formData = new FormData();
    
    // Créer l'objet JSON avec tous les champs fournis
    const personneData: any = {};
    
    if (data.nom !== undefined) personneData.nom = data.nom;
    if (data.prenom !== undefined) personneData.prenom = data.prenom;
    if (data.sexe !== undefined) personneData.sexe = data.sexe;
    if (data.localiteId !== undefined) personneData.localiteId = data.localiteId;
    if (data.situationMatrimoniale !== undefined) personneData.situationMatrimoniale = data.situationMatrimoniale;
    if (data.lieuNaissance !== undefined) personneData.lieuNaissance = data.lieuNaissance;
    if (data.dateNaissance !== undefined) personneData.dateNaissance = data.dateNaissance;
    if (data.dateAdhesion !== undefined) personneData.dateAdhesion = data.dateAdhesion;
    if (data.adresse !== undefined) personneData.adresse = data.adresse;
    if (data.telephone !== undefined) personneData.telephone = data.telephone;
    if (data.email !== undefined) personneData.email = data.email;
    if (data.fonction !== undefined) personneData.fonction = data.fonction;
    if (data.lienParente !== undefined) personneData.lienParente = data.lienParente;
    if (data.parrainId !== undefined) personneData.parrainId = data.parrainId;
    if (data.statut !== undefined) personneData.statut = data.statut;
    
    // Ajouter les 2 parts au FormData
    formData.append('data', new Blob([JSON.stringify(personneData)], { type: 'application/json' }));
    if (data.photo) {
      formData.append('photo', data.photo);
    }

    return this.http.put<PersonneACharge>(`${this.baseUrl}/${id}`, formData);
  }

  deletePersonneACharge(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  toggleStatut(id: string): Observable<PersonneACharge> {
    return this.http.patch<PersonneACharge>(`${this.baseUrl}/${id}/statut`, {});
  }
}
