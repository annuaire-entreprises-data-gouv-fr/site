import type { IAPIEntrepriseResponse } from "../client.server";

interface IAPIEntrepriseDirigeantFondation {
  fonction?: string | null;
  nom?: string | null;
  prenom?: string | null;
  qualite?: string | null;
}

/**
 * Blocks restricted by token scope (`beneficiaires_effectifs`,
 * `annees_appel_generosite_publique`, `annees_financements_etrangers`)
 * are absent from the response when the token lacks the matching scope.
 *
 * @see https://entreprise.api.gouv.fr/catalogue/siaf/fondations
 * @see https://entreprise.api.gouv.fr/open-api-without-deprecated-paths.yml
 */
export type IAPIEntrepriseFondationsRestreintes = IAPIEntrepriseResponse<{
  identifiants: {
    rnf: string;
    siren: string | null;
    siret_siege: string | null;
  };
  identite: {
    type_fondation: "FRUP" | "FE" | "FDD";
    nom: string;
    etat: {
      statut: string;
      date_effet: string | null;
    };
    date_creation: string | null;
    duree: {
      determinee: boolean | null;
      date_terme: string | null;
    };
    cloture_exercice: {
      mois: number | null;
      jour: number | null;
    };
    adresse_siege: {
      adresse_complete: string | null;
      numero_voie: string | null;
      libelle_voie: string | null;
      code_insee: string | null;
      code_postal: string | null;
      commune: string | null;
      pays: string | null;
    };
    courriel: string | null;
    telephone: string | null;
  };
  service_instructeur: {
    code: string | null;
    libelle: string | null;
  };
  activites: {
    objet: string;
    domaines_interet_general: string[];
    activite_internationale_prevue_par_statuts: boolean | null;
  };
  filiation: Array<{
    type_operation?: string;
    identifiant?: string | null;
  }>;
  /** Current dirigeants only */
  dirigeants: IAPIEntrepriseDirigeantFondation[];
  /** Scope fondations_mi_siaf_beneficiaires_effectifs: current and former dirigeants with full identity */
  beneficiaires_effectifs?: Array<
    IAPIEntrepriseDirigeantFondation & {
      date_naissance?: string | null;
      nationalite?: string | null;
      pays_residence?: string | null;
      profession?: string | null;
      date_entree_fonction?: string | null;
      date_sortie_fonction?: string | null;
      fondateur?: boolean | null;
      adresse_domiciliation?: {
        adresse_complete?: string | null;
        pays?: string | null;
      };
    }
  >;
  situation_financiere: {
    annees_subventions_publiques: number[];
    /** Scope fondations_mi_siaf_controle */
    annees_appel_generosite_publique?: number[];
    /** Scope fondations_mi_siaf_controle */
    annees_financements_etrangers?: number[];
  };
  documents: Array<{
    id?: string;
    type?: string;
    nom_original?: string | null;
    type_mime?: string | null;
    taille?: number | null;
    date_effet?: string | null;
    date_depot?: string | null;
    /** Download link valid 1 hour, bound to the token that obtained it */
    url?: string;
  }>;
}>;
