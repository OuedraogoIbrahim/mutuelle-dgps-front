export interface Configuration {
    nomApplication: string | null;
    email: string | null;
    telephone: string | null;
    twitter: string | null;
    linkedin: string | null;
    facebook: string | null;
    adresse: string | null;
    delaiValiditeActualite?: number; // Délai de validité des actualités en jours
    updatedAt?: string;
}

export interface UpdateConfigurationDto {
    nomApplication: string;
    email: string;
    telephone: string;
    twitter: string;
    linkedin: string;
    facebook: string;
    adresse: string;
    delaiValiditeActualite?: number; // Délai de validité des actualités en jours
}
