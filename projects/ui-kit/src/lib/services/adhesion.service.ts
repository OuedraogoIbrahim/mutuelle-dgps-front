import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, BehaviorSubject, catchError } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import {
    Adhesion,
    DemandeAdhesion,
    Adherent,
    CarteDonnees,
    PayerCotisationRequest,
    Cotisation,
    CreateCompteAdherentRequest
} from '../models/adhesion.models';
import { Page } from '../models/user.models';

// Mock data
const INITIAL_MOCK_ADHERENTS: Adherent[] = [
  {
    id: 'adh-001',
    matricule: 'ADH001',
    nom: 'Kaboré',
    prenom: 'Marie',
    email: 'marie.kabore@example.com',
    telephone: '+226 70 22 22 22',
    dateNaissance: '1988-05-15',
    sexe: 'F',
    profession: 'Infirmière',
    adresse: 'Rue de l\'Université, Ouagadougou',
    ville: 'Ouagadougou',
    localite: 'Ouagadougou',
    localiteCode: 'LOC-001',
    statut: 'ACTIF',
    typeAdhesion: 'INDIVIDUELLE',
        situationMatrimoniale: 'Mariée',
        lieuNaissance: 'Kaya',
        dateAdhesion: '2024-02-18',
        beneficiaires: [
            {
                id: 'ben-001',
                nom: 'Kaboré',
                prenom: 'Salif',
                lienParente: 'CONJOINT',
                sexe: 'M',
                village: 'Ouagadougou',
                situationMatrimoniale: 'Marié',
                lieuNaissance: 'Kaya',
                dateNaissance: '1984-07-04',
                adresse: 'Rue de l\'Université, Ouagadougou',
                telephone: '+226 70 88 88 88',
                email: 'salif.kabore@example.com',
                profession: 'Comptable',
                montantCotisation: 5000,
                dateAdhesion: '2024-02-18'
            },
            {
                id: 'ben-002',
                nom: 'Kaboré',
                prenom: 'Aïcha',
                lienParente: 'ENFANT',
                sexe: 'F',
                village: 'Ouagadougou',
                situationMatrimoniale: 'Célibataire',
                lieuNaissance: 'Ouagadougou',
                dateNaissance: '2014-09-12',
                adresse: 'Rue de l\'Université, Ouagadougou',
                telephone: '+226 70 33 22 11',
                email: 'aicha.kabore@example.com',
                profession: 'Élève',
                montantCotisation: 2500,
                dateAdhesion: '2024-02-18'
            }
        ],
        mutuelleId: 'mut-001',
        mutuelleName: 'Mutuelle des Fonctionnaires',
        montantAdhesion: 10000
  },
  {
    id: 'adh-002',
    matricule: 'ADH002',
    nom: 'Ouédraogo',
    prenom: 'Jean',
    email: 'jean.ouedraogo@example.com',
    telephone: '+226 70 11 11 11',
    dateNaissance: '1980-03-20',
    sexe: 'M',
    profession: 'Enseignant',
    adresse: 'Quartier Dassasgo, Ouagadougou',
    ville: 'Ouagadougou',
    localite: 'Ouagadougou',
    localiteCode: 'LOC-001',
    statut: 'ACTIF',
    typeAdhesion: 'FAMILIALE',
        situationMatrimoniale: 'Marié',
        lieuNaissance: 'Tenkodogo',
        dateAdhesion: '2023-11-02',
        beneficiaires: [
            {
                id: 'ben-010',
                nom: 'Ouédraogo',
                prenom: 'Clarisse',
                lienParente: 'CONJOINT',
                sexe: 'F',
                village: 'Ouagadougou',
                situationMatrimoniale: 'Mariée',
                lieuNaissance: 'Fada N\'Gourma',
                dateNaissance: '1983-01-28',
                adresse: 'Quartier Dassasgo, Ouagadougou',
                telephone: '+226 71 11 11 11',
                email: 'clarisse.ouedraogo@example.com',
                profession: 'Commerçante',
                montantCotisation: 15000,
                dateAdhesion: '2023-11-02'
            },
            {
                id: 'ben-011',
                nom: 'Ouédraogo',
                prenom: 'Yann',
                lienParente: 'ENFANT',
                sexe: 'M',
                village: 'Ouagadougou',
                situationMatrimoniale: 'Célibataire',
                lieuNaissance: 'Ouagadougou',
                dateNaissance: '2010-04-06',
                adresse: 'Quartier Dassasgo, Ouagadougou',
                telephone: '+226 72 22 22 22',
                email: 'yann.ouedraogo@example.com',
                profession: 'Élève',
                montantCotisation: 7500,
                dateAdhesion: '2023-11-02'
            }
        ],
        mutuelleId: 'mut-001',
        mutuelleName: 'Mutuelle des Fonctionnaires',
        montantAdhesion: 15000
  },
  {
    id: 'adh-003',
    matricule: 'ADH003',
    nom: 'Traoré',
    prenom: 'Fatou',
    email: 'fatou.traore@example.com',
    telephone: '+226 70 33 33 33',
    dateNaissance: '1992-08-10',
    sexe: 'F',
    profession: 'Avocate',
    adresse: 'Quartier Cissin, Ouagadougou',
    ville: 'Ouagadougou',
    localite: 'Ouagadougou',
    localiteCode: 'LOC-001',
    statut: 'ACTIF',
    typeAdhesion: 'INDIVIDUELLE',
        situationMatrimoniale: 'Célibataire',
        lieuNaissance: 'Bobo-Dioulasso',
        dateAdhesion: '2024-06-12',
        beneficiaires: [],
        mutuelleId: 'mut-001',
        mutuelleName: 'Mutuelle des Fonctionnaires',
        montantAdhesion: 8000
  },
  {
    id: 'adh-004',
    matricule: 'ADH004',
    nom: 'Sawadogo',
    prenom: 'Ahmed',
    email: 'ahmed.sawadogo@example.com',
    telephone: '+226 70 44 44 44',
    dateNaissance: '1985-11-25',
    sexe: 'M',
    profession: 'Médecin',
    adresse: 'Secteur 1, Ouagadougou',
    ville: 'Ouagadougou',
    localite: 'Ouagadougou',
    localiteCode: 'LOC-001',
    statut: 'SUSPENDU',
    typeAdhesion: 'FAMILIALE',
        situationMatrimoniale: 'Marié',
        lieuNaissance: 'Ouahigouya',
        dateAdhesion: '2022-09-30',
        beneficiaires: [
            {
                id: 'ben-020',
                nom: 'Sawadogo',
                prenom: 'Mariam',
                lienParente: 'CONJOINT',
                sexe: 'F',
                village: 'Ouagadougou',
                situationMatrimoniale: 'Mariée',
                lieuNaissance: 'Koupéla',
                dateNaissance: '1987-03-09',
                adresse: 'Secteur 1, Ouagadougou',
                telephone: '+226 73 33 33 33',
                email: 'mariam.sawadogo@example.com',
                profession: 'Pharmacienne',
                montantCotisation: 15000,
                dateAdhesion: '2022-09-30'
            },
            {
                id: 'ben-021',
                nom: 'Sawadogo',
                prenom: 'Ismael',
                lienParente: 'ENFANT',
                sexe: 'M',
                village: 'Ouagadougou',
                situationMatrimoniale: 'Célibataire',
                lieuNaissance: 'Ouagadougou',
                dateNaissance: '2012-12-01',
                adresse: 'Secteur 1, Ouagadougou',
                telephone: '+226 74 44 44 44',
                email: 'ismael.sawadogo@example.com',
                profession: 'Élève',
                montantCotisation: 5000,
                dateAdhesion: '2022-09-30'
            },
            {
                id: 'ben-022',
                nom: 'Sawadogo',
                prenom: 'Daniel',
                lienParente: 'ENFANT',
                sexe: 'M',
                village: 'Ouagadougou',
                situationMatrimoniale: 'Célibataire',
                lieuNaissance: 'Ouagadougou',
                dateNaissance: '2015-06-17',
                adresse: 'Secteur 1, Ouagadougou',
                telephone: '+226 75 55 55 55',
                email: 'daniel.sawadogo@example.com',
                profession: 'Élève',
                montantCotisation: 5000,
                dateAdhesion: '2022-09-30'
            }
        ],
        mutuelleId: 'mut-001',
        mutuelleName: 'Mutuelle des Fonctionnaires',
        montantAdhesion: 20000
  },
  {
    id: 'adh-005',
    matricule: 'ADH005',
    nom: 'Balima',
    prenom: 'Zoé',
    email: 'zoe.balima@example.com',
    telephone: '+226 70 55 55 55',
    dateNaissance: '1990-02-14',
    sexe: 'F',
    profession: 'Développeuse',
    adresse: 'Secteur 3, Ouagadougou',
    ville: 'Ouagadougou',
    localite: 'Ouagadougou',
    localiteCode: 'LOC-001',
    statut: 'ACTIF',
    typeAdhesion: 'INDIVIDUELLE',
        situationMatrimoniale: 'Célibataire',
        lieuNaissance: 'Ouagadougou',
        dateAdhesion: '2024-08-05',
        beneficiaires: [],
        mutuelleId: 'mut-001',
        mutuelleName: 'Mutuelle des Fonctionnaires',
        montantAdhesion: 7000
  }
];

@Injectable({
    providedIn: 'root'
})
export class AdhesionService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private baseUrl = this.config.apiUrl;
    
    // BehaviorSubject to track adherents
    private adherentsSubject = new BehaviorSubject<Adherent[]>(INITIAL_MOCK_ADHERENTS);
    public adherents$ = this.adherentsSubject.asObservable();

    // Souscriptions / Demandes d'adhésion
    createDemandeAdhesion(demande: DemandeAdhesion): Observable<Adhesion> {
        return this.http.post<Adhesion>(`${this.baseUrl}/souscriptions`, demande);
    }

    getAdhesions(page: number = 0, size: number = 10, search?: string, statut?: string): Observable<Page<Adhesion>> {
        // Mock implementation - return adhesions from adherents with beneficiaires
        const allAdherents = this.adherentsSubject.value;
        
        // Create mock adhesions from adherents
        const adhesions: Adhesion[] = allAdherents.map(adherent => ({
            id: `adhs-${adherent.id}`,
            adherent: adherent,
            mutuelleId: 'mutuelle-001',
            typeAdhesion: 'INDIVIDUELLE',
            dateAdhesion: new Date().toISOString().split('T')[0],
            statut: 'ACTIVE',
            packs: [
                { id: 'pack-001', nom: 'Pack Standard', estPackDeBase: true, actif: true, cotisationParPersonne: 8000 },
                { id: 'pack-002', nom: 'Pack Premium', estPackDeBase: false, actif: true, cotisationParPersonne: 15000 }
            ],
            beneficiaires: []
        }));

        // Apply search filter
        let filtered = adhesions;
        if (search) {
            const searchLower = search.toLowerCase();
            filtered = adhesions.filter(a => 
                a.adherent.nom.toLowerCase().includes(searchLower) ||
                a.adherent.prenom.toLowerCase().includes(searchLower) ||
                a.adherent.matricule?.toLowerCase().includes(searchLower)
            );
        }

        // Apply pagination
        const startIndex = page * size;
        const endIndex = startIndex + size;
        const paginatedContent = filtered.slice(startIndex, endIndex);

        const result: Page<Adhesion> = {
            content: paginatedContent,
            totalElements: filtered.length,
            totalPages: Math.ceil(filtered.length / size),
            number: page,
            size: size
        };

        return of(result);
    }

    getAdhesion(id: string): Observable<Adhesion> {
        return this.http.get<Adhesion>(`${this.baseUrl}/adhesions/${id}`);
    }

    validerAdhesion(id: string): Observable<Adhesion> {
        return this.http.patch<Adhesion>(`${this.baseUrl}/adhesions/${id}/valider`, {});
    }

    rejeterAdhesion(id: string, motif: string): Observable<Adhesion> {
        return this.http.patch<Adhesion>(`${this.baseUrl}/adhesions/${id}/rejeter`, { motif });
    }

    // Adhérents
    getAdherents(page: number = 0, size: number = 10, search?: string): Observable<Page<Adherent>> {
        return new Observable(observer => {
            const adherents = this.adherentsSubject.value;
            
            let filteredAdherents = adherents;
            if (search) {
                const searchLower = search.toLowerCase();
                filteredAdherents = adherents.filter(a => 
                    a.nom.toLowerCase().includes(searchLower) || 
                    a.prenom.toLowerCase().includes(searchLower) ||
                    a.email.toLowerCase().includes(searchLower)
                );
            }

            const startIndex = page * size;
            const endIndex = startIndex + size;
            const content = filteredAdherents.slice(startIndex, endIndex);

            const pageObj: Page<Adherent> = {
                content,
                totalElements: filteredAdherents.length,
                totalPages: Math.ceil(filteredAdherents.length / size),
                size: size,
                number: page,
                first: page === 0,
                last: endIndex >= filteredAdherents.length
            };

            observer.next(pageObj);
            observer.complete();
        });
    }

    getAdherent(id: string): Observable<Adherent> {
        const adherent = this.adherentsSubject.value.find(a => a.id === id);
        if (adherent) {
            return of(adherent);
        }
        return this.http.get<Adherent>(`${this.baseUrl}/adherents/${id}`);
    }

    getTotalBeneficiaires(): number {
        return this.adherentsSubject.value.reduce((total, adherent) => {
            const count = adherent.beneficiaires?.length ?? 0;
            return total + count;
        }, 0);
    }

    /**
     * Create a new adherent
     */
    createAdherent(adherent: Partial<Adherent>): Observable<Adherent> {
        const localite = adherent.localite || adherent.ville || '';
        const localiteCode = adherent.localiteCode;
        const typeAdhesion = adherent.typeAdhesion || 'INDIVIDUELLE';
        const montantAdhesion = adherent.montantAdhesion ?? undefined;
        const montantCotisation = adherent.montantCotisation ?? undefined;
        const dateAdhesion = adherent.dateAdhesion || new Date().toISOString().split('T')[0];
        const situationMatrimoniale = adherent.situationMatrimoniale;
        const lieuNaissance = adherent.lieuNaissance;
        const lienParente = adherent.lienParente;
        const beneficiaires = adherent.beneficiaires ?? [];

        const newAdherent: Adherent = {
            id: `adh-${Date.now()}`,
            matricule: `ADH${this.adherentsSubject.value.length + 1}`,
            nom: adherent.nom || '',
            prenom: adherent.prenom || '',
            email: adherent.email || '',
            telephone: adherent.telephone || '',
            dateNaissance: adherent.dateNaissance || new Date().toISOString().split('T')[0],
            sexe: adherent.sexe || 'M',
            profession: adherent.profession,
            adresse: adherent.adresse,
            ville: localite,
            localite,
            localiteCode,
            statut: 'ACTIF',
            typeAdhesion,
            systemeAdhesionCode: adherent.systemeAdhesionCode,
            montantAdhesion,
            montantCotisation,
            dateAdhesion,
            situationMatrimoniale,
            lieuNaissance,
            lienParente,
            beneficiaires,
            mutuelleId: 'mut-001',
            mutuelleName: 'Mutuelle des Fonctionnaires'
        };
        
        const currentAdherents = this.adherentsSubject.value;
        this.adherentsSubject.next([...currentAdherents, newAdherent]);
        return of(newAdherent);
    }

    /**
     * Update an existing adherent
     */
    updateAdherent(id: string, adherent: Partial<Adherent>): Observable<Adherent> {
        const currentAdherents = this.adherentsSubject.value;
        const index = currentAdherents.findIndex(a => a.id === id);
        if (index !== -1) {
            const updated = { ...currentAdherents[index], ...adherent } as Adherent;
            if (adherent.localite && adherent.localite !== currentAdherents[index].localite) {
                updated.localite = adherent.localite;
                updated.ville = adherent.localite;
            }
            if (adherent.ville && !adherent.localite) {
                updated.localite = adherent.ville;
            }
            if (adherent.localiteCode) {
                updated.localiteCode = adherent.localiteCode;
            }
            if (adherent.montantAdhesion !== undefined) {
                updated.montantAdhesion = adherent.montantAdhesion;
            }
            if (adherent.montantCotisation !== undefined) {
                updated.montantCotisation = adherent.montantCotisation;
            }
            if (adherent.dateAdhesion) {
                updated.dateAdhesion = adherent.dateAdhesion;
            }
            if (adherent.situationMatrimoniale) {
                updated.situationMatrimoniale = adherent.situationMatrimoniale;
            }
            if (adherent.lieuNaissance) {
                updated.lieuNaissance = adherent.lieuNaissance;
            }
            if (adherent.lienParente) {
                updated.lienParente = adherent.lienParente;
            }
            if (adherent.beneficiaires) {
                updated.beneficiaires = adherent.beneficiaires;
            }
            const newAdherents = [...currentAdherents];
            newAdherents[index] = updated;
            this.adherentsSubject.next(newAdherents);
            return of(updated);
        }
        return this.http.put<Adherent>(`${this.baseUrl}/adherents/${id}`, adherent);
    }

    // QR Code et Carte numérique
    generateQRCode(adherentId: string): Observable<Blob> {
        return this.http.get(`${this.baseUrl}/adherents/${adherentId}/qrcode`, {
            responseType: 'blob'
        });
    }

    // Alias for component usage
    getAdherentQRCode(adherentId: string): Observable<string> {
        return this.http.get(`${this.baseUrl}/adherents/${adherentId}/qrcode`, {
            responseType: 'text'
        });
    }

    getCarteNumerique(adherentId: string): Observable<Blob> {
        return this.http.get(`${this.baseUrl}/adherents/${adherentId}/carte-numerique`, {
            responseType: 'blob'
        });
    }

    // Alias for component usage
    getAdherentCard(adherentId: string): Observable<Blob> {
        return this.getCarteNumerique(adherentId);
    }

    getCarteDonnees(adherentId: string): Observable<CarteDonnees> {
        return this.http.get<CarteDonnees>(`${this.baseUrl}/adherents/admin/${adherentId}/carte-donnees`);
    }

    // Cotisations
    payerCotisation(request: PayerCotisationRequest): Observable<Cotisation> {
        return this.http.post<Cotisation>(`${this.baseUrl}/adhesions/cotisation/payer`, request);
    }

    getCotisations(adherentId: string): Observable<Cotisation[]> {
        return this.http.get<Cotisation[]>(`${this.baseUrl}/cotisations/adherent/${adherentId}`);
    }

    // Compte adhérent (mobile)
    creerCompteAdherent(request: CreateCompteAdherentRequest): Observable<any> {
        return this.http.post(`${this.baseUrl}/mobile/creer-compte`, request);
    }
}
