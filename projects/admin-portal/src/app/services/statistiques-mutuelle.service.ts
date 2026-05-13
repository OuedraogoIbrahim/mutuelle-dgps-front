import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';

export interface StatistiquesMutuelle {
  mutuelle: {
    id: string;
    nom: string;
    sigle: string;
    numeroAgrement: string;
    dateAgrement: string;
    estAgreee: boolean;
    categorie: string;
    region: string;
    email: string;
    telephone: string;
  };
  statistiques: {
    nombreAdherents: number;
    nombreAdherentsActifs: number;
    nombreAdherentsInactifs: number;
    nombreAdherentsSuspendus: number;
    nombrePersonnesACharge: number;
    nombrePersonnesAChargeActives: number;
    nombreTotalBeneficiaires: number;
    nombreParrains: number;
    nombreLocalites: number;
    nombreSystemesAdhesion: number;
  };
  systemesAdhesion: Array<{
    id: string;
    nom: string;
    type: string;
    montantAdhesion: number;
    montantCotisation: number;
    nombreAdherents: number;
    nombrePersonnesACharge: number;
  }>;
  evolutionAdhesions: Array<{
    mois: string;
    nouveauxAdherents: number;
    nouvellesPersonnesACharge: number;
    totalBeneficiaires: number;
  }>;
  packsSoins: {
    nombrePacksTotal: number;
    nombrePacksActifs: number;
    packs: Array<{
      id: string;
      code: string;
      nom: string;
      montantCotisation: number;
      periodicite: string;
      actif: boolean;
      nombrePrestations: number;
      nombreSouscriptions: number;
    }>;
  };
  prestations: {
    nombrePrestationsTotal: number;
    nombrePrestationsActives: number;
    repartitionCategories: {
      consultation: number;
      analyse: number;
      hospitalisation: number;
      acte: number;
      medicament: number;
    };
  };
  geographie: {
    localites: Array<{
      id: string;
      nom: string;
      commune: string;
      province: string;
      nombreAdherents: number;
      nombrePersonnesACharge: number;
    }>;
  };
  finances: {
    totalAdhesionsEncaissees: number;
    totalCotisationsEncaissees: number;
    montantTotalEncaisse: number;
    montantCotisationMensuelleAttendue: number;
  };
  cotisations: {
    nombreTotalCotisations: number;
    cotisationsEnRegle: number;
    cotisationsEnRetard: number;
    evolutionCotisations: Array<{
      mois: string;
      nombreCotisations: number;
      montantTotal: number;
    }>;
  };
  sante: {
    nombreConventions: number;
    nombreCentresSante: number;
    nombreActesMedicaux: number;
    nombreBordereaux: number;
    montantTotalActes: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class StatistiquesMutuelleService {
  private http = inject(HttpClient);
  private config = inject(API_CONFIG);
  private baseUrl = `${this.config.apiUrl}/admin/statistiques/mutuelles`;

  getStatistiquesMutuelle(mutuelleId: string): Observable<StatistiquesMutuelle> {
    return this.http.get<StatistiquesMutuelle>(`${this.baseUrl}/${mutuelleId}`);
  }
}
