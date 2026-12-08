import routes from "#/clients/routes";
import constants from "#/models/constants";
import type {
  IDirigeants,
  IEtatCivil,
  IObservations,
  IPersonneMorale,
} from "#/models/rne/types";
import {
  formatFirstNames,
  formatLastName,
  formatRole,
  type Siren,
} from "#/utils/helpers";
import { clientAPIProxy } from "../client.server";
import type {
  IRNEEtatCivilProxyResponse,
  IRNEImmatriculationDateProxyResponse,
  IRNEObservationsFallbackProxyResponse,
  IRNEPersonneMoraleProxyResponse,
  IRNEProxyResponse,
} from "./types";

/**
 * RNE through the API proxy - API RNE
 * @param siren
 */
export const clientRNEImmatriculation = async (
  siren: Siren,
  signal?: AbortSignal
) => {
  const response = await clientAPIProxy<IRNEProxyResponse>(
    routes.proxy.rne.immatriculation.default(siren),
    {
      timeout: constants.timeout.XS,
      signal,
    }
  );
  return mapToDomainObject(response);
};

/**
 * RNE through the API proxy - API RNE - Immatriculation Date
 * @param siren
 */
export const clientRNEImmatriculationDate = async (
  siren: Siren,
  signal?: AbortSignal
) => {
  const response = await clientAPIProxy<IRNEImmatriculationDateProxyResponse>(
    routes.proxy.rne.immatriculation.date(siren),
    {
      timeout: constants.timeout.XS,
      signal,
    }
  );
  return response;
};

/**
 * RNE observations through the API proxy - scrapping site as fallback
 * @param siren
 */
export const clientRNEObservationsFallback = async (
  siren: Siren,
  signal?: AbortSignal
) => {
  const response = await clientAPIProxy<IRNEObservationsFallbackProxyResponse>(
    routes.proxy.rne.observations.fallback(siren),
    {
      timeout: constants.timeout.XXXL,
      signal,
    }
  );
  return mapObservationsToDomainObject(response);
};

export const clientRNEStatus = () =>
  clientAPIProxy<void>(routes.proxy.rne.status, {
    timeout: constants.timeout.XL,
  });

const mapToDomainObject = ({
  observations,
  dirigeants,
}: IRNEProxyResponse): {
  observations: IObservations;
  dirigeants: IDirigeants;
} => {
  const newDirigeants = dirigeants.map((dirigeant) => {
    if (!("siren" in dirigeant || "denomination" in dirigeant)) {
      const etatCivil = dirigeant as IRNEEtatCivilProxyResponse;

      const { prenom, prenoms } = formatFirstNames(etatCivil.prenom, ", ");

      return {
        sexe: null,
        nom: formatLastName(etatCivil.nom),
        nomUsage: formatLastName(etatCivil.nomUsage),
        dateNaissance: "",
        dateNaissancePartial: etatCivil.dateNaissancePartial,
        prenom,
        prenoms,
        role: formatRole(etatCivil.role),
        estDemissionnaire: etatCivil.estDemissionnaire,
        dateDemission: etatCivil.dateDemission,
      } as IEtatCivil;
    }
    const personneMorale = dirigeant as IRNEPersonneMoraleProxyResponse;

    return {
      siren: personneMorale.siren,
      denomination: personneMorale.denomination,
      natureJuridique: personneMorale.natureJuridique,
      role: formatRole(personneMorale.role),
    } as IPersonneMorale;
  });

  return {
    observations: mapObservationsToDomainObject(observations),
    dirigeants: newDirigeants,
  };
};

function mapObservationsToDomainObject(
  observations: IRNEObservationsFallbackProxyResponse
): IObservations {
  return observations
    .map((observation) => ({
      dateAjout: observation.dateAjout,
      description: observation.description,
      numObservation: observation.numObservation,
    }))
    .sort(
      (a, b) =>
        new Date(b.dateAjout).getTime() - new Date(a.dateAjout).getTime()
    );
}
