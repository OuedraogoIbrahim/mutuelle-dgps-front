import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError } from 'rxjs';
import {
  Adherent,
  CreateAdherentRequest,
  UpdateAdherentRequest,
  PagedAdherentsResponse,
} from '../models/adherent.model';
import { API_CONFIG } from './auth';

@Injectable({
  providedIn: 'root',
})
export class AdherentService {
  private http = inject(HttpClient);
  private apiConfig = inject(API_CONFIG);

  private get baseUrl(): string {
    return `${this.apiConfig.apiUrl}/mutuelles/adherents`;
  }

  /**
   * Récupère la liste paginée des adhérents de la mutuelle.
   * Le mutuelleId est extrait automatiquement du token JWT.
   */
  getAdherents(
    page: number = 0,
    size: number = 10,
    sort: string = 'createdAt,desc',
    matricule?: string,
    nom?: string,
    prenom?: string,
    dateAdhesion?: string,
    localiteId?: string,
    statutCotisante?: string
  ): Observable<PagedAdherentsResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    // Ajouter les filtres de recherche s'ils sont fournis
    if (matricule) params = params.set('matricule', matricule);
    if (nom) params = params.set('nom', nom);
    if (prenom) params = params.set('prenom', prenom);
    if (dateAdhesion) params = params.set('dateAdhesion', dateAdhesion);
    if (localiteId) params = params.set('localiteId', localiteId);
    if (statutCotisante) params = params.set('statutCotisante', statutCotisante);

    console.log('Fetching adherents with params:', { page, size, sort, matricule, nom, prenom, dateAdhesion, localiteId, statutCotisante });

    return this.http
      .get<PagedAdherentsResponse>(this.baseUrl, { params })
      .pipe(
        tap((response) =>
          console.log('Adherents fetched successfully:', response)
        ),
        catchError((error) => {
          console.error('Error fetching adherents:', error);
          throw error;
        })
      );
  }

  /**
   * Récupère un adhérent spécifique par son ID.
   */
  getAdherentById(id: string): Observable<Adherent> {
    console.log('Fetching adherent by ID:', id);

    return this.http.get<Adherent>(`${this.baseUrl}/${id}`).pipe(
      tap((adherent) => console.log('Adherent fetched successfully:', adherent)),
      catchError((error) => {
        console.error('Error fetching adherent:', error);
        throw error;
      })
    );
  }

  /**
   * Crée un nouvel adhérent.
   * Le matricule est auto-généré au format ADH-XXX.
   */
  createAdherent(
    request: CreateAdherentRequest
  ): Observable<Adherent> {
    console.log('Creating adherent with request:', request);

    const formData = new FormData();
    
    // Créer l'objet JSON avec tous les champs
    const adherentData: any = {
      nom: request.nom,
      prenom: request.prenom,
      dateNaissance: request.dateNaissance,
      sexe: request.sexe,
      localiteId: request.localiteId,
      systemeAdhesionId: request.systemeAdhesionId,
      dateAdhesion: request.dateAdhesion || new Date().toISOString().split('T')[0],
      montantAdhesion: request.montantAdhesion,
      montantCotisation: request.montantCotisation
    };
    
    // Ajouter les champs optionnels s'ils existent
    if (request.profession) adherentData.profession = request.profession;
    if (request.telephone) adherentData.telephone = request.telephone;
    if (request.email) adherentData.email = request.email;
    if (request.adresse) adherentData.adresse = request.adresse;
    if (request.ville) adherentData.ville = request.ville;
    
    // Ajouter les 2 parts au FormData
    formData.append('data', new Blob([JSON.stringify(adherentData)], { type: 'application/json' }));
    formData.append('photo', request.photo);

    return this.http.post<Adherent>(this.baseUrl, formData).pipe(
      tap((adherent) => console.log('Adherent created successfully:', adherent)),
      catchError((error) => {
        console.error('Error creating adherent:', error);
        throw error;
      })
    );
  }

  /**
   * Met à jour un adhérent existant.
   * Le matricule ne peut pas être modifié.
   */
  updateAdherent(
    id: string,
    request: UpdateAdherentRequest
  ): Observable<Adherent> {
    console.log('Updating adherent with ID:', id, 'Request:', request);

    const formData = new FormData();
    
    // Créer l'objet JSON avec tous les champs
    const adherentData: any = {
      nom: request.nom,
      prenom: request.prenom,
      dateNaissance: request.dateNaissance,
      sexe: request.sexe,
      localiteId: request.localiteId,
      systemeAdhesionId: request.systemeAdhesionId,
      dateAdhesion: request.dateAdhesion || new Date().toISOString().split('T')[0],
      montantAdhesion: request.montantAdhesion,
      montantCotisation: request.montantCotisation
    };
    
    // Ajouter les champs optionnels s'ils existent
    if (request.profession) adherentData.profession = request.profession;
    if (request.telephone) adherentData.telephone = request.telephone;
    if (request.email) adherentData.email = request.email;
    if (request.adresse) adherentData.adresse = request.adresse;
    if (request.ville) adherentData.ville = request.ville;
    
    // Ajouter les 2 parts au FormData
    formData.append('data', new Blob([JSON.stringify(adherentData)], { type: 'application/json' }));
    if (request.photo) {
      formData.append('photo', request.photo);
    }

    return this.http.put<Adherent>(`${this.baseUrl}/${id}`, formData).pipe(
      tap((adherent) => console.log('Adherent updated successfully:', adherent)),
      catchError((error) => {
        console.error('Error updating adherent:', error);
        throw error;
      })
    );
  }

  /**
   * Bascule le statut d'un adhérent (ACTIF ↔ INACTIF).
   */
  toggleStatut(id: string): Observable<Adherent> {
    console.log('Toggling status for adherent with ID:', id);

    return this.http.patch<Adherent>(`${this.baseUrl}/${id}/toggle-statut`, {}).pipe(
      tap((adherent) => console.log('Adherent status toggled successfully:', adherent)),
      catchError((error) => {
        console.error('Error toggling adherent status:', error);
        throw error;
      })
    );
  }

  /**
   * Supprime un adhérent (soft delete).
   * L'adhérent n'est pas physiquement supprimé, mais marqué comme supprimé.
   */
  deleteAdherent(id: string): Observable<void> {
    console.log('Deleting adherent with ID:', id);

    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => console.log('Adherent deleted successfully')),
      catchError((error) => {
        console.error('Error deleting adherent:', error);
        throw error;
      })
    );
  }
}
