export interface IDirigeantFondation {
  adresseDomiciliation?: {
    adresseComplete?: string | null;
    pays?: string | null;
  };
  dateEntreeFonction?: string | null;
  dateNaissance?: string | null;
  dateSortieFonction?: string | null;
  fonction?: string | null;
  fondateur?: boolean | null;
  nationalite?: string | null;
  nom?: string | null;
  paysResidence?: string | null;
  prenom?: string | null;
  profession?: string | null;
  qualite?: string | null;
}

export interface IFondationsRestreintes {
  /**
   * Current and former dirigeants with full identity.
   * null when not served by API Entreprise or not allowed for the use case.
   */
  beneficiairesEffectifs: IDirigeantFondation[] | null;
  /** Current dirigeants: name, fonction and qualité only */
  dirigeants: IDirigeantFondation[];
  documents: Array<{
    id?: string;
    type?: string;
    nomOriginal?: string | null;
    typeMime?: string | null;
    taille?: number | null;
    dateEffet?: string | null;
    dateDepot?: string | null;
  }>;
  filiation: Array<{
    typeOperation?: string;
    identifiant?: string | null;
  }>;
  situationFinanciere: {
    anneesSubventionsPubliques: number[];
    /** null when not served or not allowed for the use case */
    anneesAppelGenerositePublique: number[] | null;
    /** null when not served or not allowed for the use case */
    anneesFinancementsEtrangers: number[] | null;
  };
}
