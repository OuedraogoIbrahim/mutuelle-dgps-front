import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { 
    Commentaire, 
    CommentaireRequest, 
    Synthese, 
    SyntheseRequest
} from '../models/commentaire.models';

@Injectable({
    providedIn: 'root'
})
export class CommentaireService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/cotems`;

    /**
     * Lister les commentaires d'un dossier
     */
    getCommentairesDossier(demandeId: string): Observable<Commentaire[]> {
        return this.http.get<Commentaire[]>(
            `${this.apiUrl}/mes-dossiers/${demandeId}/commentaires`
        );
    }

    /**
     * Ajouter un commentaire
     */
    ajouterCommentaire(demandeId: string, data: CommentaireRequest): Observable<Commentaire> {
        return this.http.post<Commentaire>(
            `${this.apiUrl}/mes-dossiers/${demandeId}/commentaires`,
            data
        );
    }

    /**
     * Modifier un commentaire
     */
    modifierCommentaire(commentaireId: string, data: CommentaireRequest): Observable<Commentaire> {
        return this.http.put<Commentaire>(
            `${this.apiUrl}/mes-dossiers/commentaires/${commentaireId}`,
            data
        );
    }

    /**
     * Supprimer un commentaire
     */
    supprimerCommentaire(commentaireId: string): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/mes-dossiers/commentaires/${commentaireId}`
        );
    }

    /**
     * Récupérer la synthèse d'un dossier
     */
    getSynthese(demandeId: string): Observable<Synthese | null> {
        return this.http.get<Synthese | null>(
            `${this.apiUrl}/mes-dossiers/${demandeId}/synthese`
        );
    }

    /**
     * Créer ou modifier une synthèse (réservé au responsable)
     */
    creerOuModifierSynthese(demandeId: string, data: SyntheseRequest): Observable<Synthese> {
        return this.http.post<Synthese>(
            `${this.apiUrl}/mes-dossiers/${demandeId}/synthese`,
            data
        );
    }

    /**
     * Approuver un dossier (réservé au responsable avec peutFaireSynthese = true)
     */
    approuverDossier(demandeId: string, commentaire: string): Observable<any> {
        return this.http.post<any>(
            `${this.apiUrl}/mes-dossiers/${demandeId}/approuver`,
            { commentaire }
        );
    }

    /**
     * Rejeter un dossier (réservé au responsable avec peutFaireSynthese = true)
     */
    rejeterDossier(demandeId: string, motifRejet: string): Observable<any> {
        return this.http.post<any>(
            `${this.apiUrl}/mes-dossiers/${demandeId}/rejeter`,
            { motifRejet }
        );
    }
}
