import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { 
    UtilisateurCotems, 
    UtilisateurCotemsPageResponse, 
    AssignationDossier,
    MesDossiersResponse,
    DossierDetailResponse,
    AssignationPayload 
} from '../models/assignation.models';

@Injectable({
    providedIn: 'root'
})
export class AssignationService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/cotems`;

    /**
     * Lister les utilisateurs COTEMS
     */
    getUtilisateursCotems(page = 0, size = 20, sort = 'nom,asc'): Observable<UtilisateurCotemsPageResponse> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', sort);
        return this.http.get<UtilisateurCotemsPageResponse>(`${this.apiUrl}/utilisateurs`, { params });
    }

    /**
     * Détails d'un utilisateur COTEMS
     */
    getUtilisateurById(userId: string): Observable<UtilisateurCotems> {
        return this.http.get<UtilisateurCotems>(`${this.apiUrl}/utilisateurs/${userId}`);
    }

    /**
     * Assigner un dossier à des utilisateurs
     */
    assignerDossier(demandeId: string, payload: AssignationPayload): Observable<AssignationDossier[]> {
        return this.http.post<AssignationDossier[]>(
            `${this.apiUrl}/demandes-agrement/${demandeId}/assigner`, 
            payload
        );
    }

    /**
     * Modifier les assignations d'un dossier (remplace toutes les assignations)
     */
    modifierAssignations(demandeId: string, payload: AssignationPayload): Observable<AssignationDossier[]> {
        return this.http.put<AssignationDossier[]>(
            `${this.apiUrl}/demandes-agrement/${demandeId}/assigner`, 
            payload
        );
    }

    /**
     * Lister les assignations d'un dossier
     */
    getAssignationsDossier(demandeId: string): Observable<AssignationDossier[]> {
        return this.http.get<AssignationDossier[]>(
            `${this.apiUrl}/demandes-agrement/${demandeId}/assignations`
        );
    }

    /**
     * Retirer une assignation
     */
    retirerAssignation(assignationId: string): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/demandes-agrement/assignations/${assignationId}`
        );
    }

    /**
     * Lister mes dossiers assignés (pour UTILISATEUR_COTEMS)
     */
    getMesDossiersAssignes(
        page = 0, 
        size = 10, 
        search = '', 
        statut = ''
    ): Observable<{content: MesDossiersResponse[], page: {number: number, size: number, totalElements: number, totalPages: number}}> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (search) {
            params = params.set('search', search);
        }
        if (statut) {
            params = params.set('statut', statut);
        }

        return this.http.get<{content: MesDossiersResponse[], page: {number: number, size: number, totalElements: number, totalPages: number}}>(
            `${this.apiUrl}/mes-dossiers`,
            { params }
        );
    }

    /**
     * Détails d'un dossier assigné (pour UTILISATEUR_COTEMS)
     */
    getDossierAssigne(demandeId: string): Observable<DossierDetailResponse> {
        return this.http.get<DossierDetailResponse>(`${this.apiUrl}/mes-dossiers/${demandeId}`);
    }

    /**
     * Visualiser un document (affichage inline dans le navigateur)
     */
    visualiserDocument(demandeId: string, documentId: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/mes-dossiers/${demandeId}/documents/${documentId}/visualiser`, {
            responseType: 'blob'
        });
    }

    /**
     * Télécharger un document (mode attachment)
     */
    telechargerDocument(demandeId: string, documentId: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/mes-dossiers/${demandeId}/documents/${documentId}/telecharger`, {
            responseType: 'blob'
        });
    }
}
