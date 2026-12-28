interface IActeRNE {
  dateDepot: string;
  detailsDocuments: { nom: string; label: string }[];
  id: string;
}

interface IBilanRNE {
  confidentiality: string;
  dateCloture: string;
  dateDepot: string;
  id: string;
  typeBilan: string;
}

export interface IDocumentsRNE {
  actes: IActeRNE[];
  bilans: IBilanRNE[];
  hasBilanConsolide: boolean;
}

export interface IEtatCivil {
  dateNaissance?: string;
  dateNaissancePartial?: string;
  isProtected?: boolean;
  lieuNaissance?: string;
  nationalite?: string;
  nom: string;
  nomUsage?: string;
  prenom: string;
  prenoms: string;
  roles: IRole[];
  sexe: "M" | "F" | null;
}

export type IEtatCivilLiensCapitalistiques = IEtatCivil & {
  pourcentage: number;
  nombre_parts: number;
  pays: string;
};

export type IEtatCivilMergedIGInpi = IEtatCivil & {
  roles: IRole[];
  isInInpi: boolean;
  isInIg: boolean;
};

export interface IPersonneMorale {
  denomination: string;
  natureJuridique: string | null;
  roles: IRole[];
  siren: string;
}

export type IPersonneMoraleMergedIGInpi = IPersonneMorale & {
  roles: IRole[];
  isInInpi: boolean;
  isInIg: boolean;
};

export type IPersonneMoraleLiensCapitalistiques = IPersonneMorale & {
  pourcentage: number;
  nombre_parts?: number;
  pays: string;
};

export type IObservations = {
  dateAjout: string;
  description: string;
  numObservation: string;
}[];

export interface IObservationsWithMetadata {
  data: IObservations;
  metadata: {
    isFallback: boolean;
  };
}

export type IDirigeants = (IEtatCivil | IPersonneMorale)[];
export type IDirigeantsMergedIGInpi = (
  | IEtatCivilMergedIGInpi
  | IPersonneMoraleMergedIGInpi
)[];

export interface IDirigeantsWithMetadata {
  data: IDirigeants;
  metadata: {
    isFallback: boolean;
  };
}

export interface IDirigeantsWithMetadataMergedIGInpi {
  data: IDirigeantsMergedIGInpi;
  metadata: {
    isFallback: boolean;
  };
}

export interface IRole {
  dateDemission: string | null;
  estDemissionnaire: boolean;
  isInIg?: boolean;
  isInInpi?: boolean;
  label: string;
}
