export interface IRNEEtatCivilProxyResponse {
  dateDemission: string | null;
  dateNaissancePartial: string;
  estDemissionnaire: boolean;
  nom: string;
  nomUsage: string;
  prenom: string;
  role: string;
}
export interface IRNEPersonneMoraleProxyResponse {
  dateDemission: string | null;
  denomination: string;
  estDemissionnaire: boolean;
  natureJuridique: string;
  role: string;
  siren: string;
}
export type IRNEObservationsProxyResponse = {
  dateAjout: string;
  description: string;
  numObservation: string;
}[];

export interface IRNEProxyResponse {
  dirigeants: (IRNEPersonneMoraleProxyResponse | IRNEEtatCivilProxyResponse)[];
  observations: IRNEObservationsProxyResponse;
}

export interface IRNEImmatriculationDateProxyResponse {
  dateMiseAJourInpi: string;
}

export type IRNEObservationsFallbackProxyResponse =
  IRNEObservationsProxyResponse;
