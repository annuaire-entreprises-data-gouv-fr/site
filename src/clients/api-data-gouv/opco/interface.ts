export interface IOpcoItem {
  __id: number;
  IDCC: string | null;
  OPCO_GESTION: string | null;
  OPCO_PROPRIETAIRE: string | null;
  SIRET: string;
}

export interface IOpcoDatagouvResponse {
  data: IOpcoItem[];
  links: {
    profile: string;
    swagger: string;
    next: string | null;
    prev: string | null;
  };
  meta: {
    page: number;
    page_size: number;
    total: number;
  };
}

export interface IOpco {
  opcoGestion: string | null;
  opcoProprietaire: string;
}
