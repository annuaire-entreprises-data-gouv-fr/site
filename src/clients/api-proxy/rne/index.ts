import routes from "#/clients/routes";
import constants from "#/models/constants";
import type { IDirigeants, IObservations } from "#/models/rne/types";
import {
  formatFirstNames,
  formatLastName,
  formatRole,
  type Siren,
} from "#/utils/helpers";
import { isPersonneMorale } from "#/utils/helpers/is-personne-morale";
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
} => ({
  observations: mapObservationsToDomainObject(observations),
  dirigeants: aggregateDirigeants(dirigeants),
});

function aggregateDirigeants(
  dirigeants: IRNEProxyResponse["dirigeants"]
): IDirigeants {
  const newDirigeants: IDirigeants = [];

  for (const dirigeant of dirigeants) {
    if ("siren" in dirigeant) {
      const personneMorale = dirigeant as IRNEPersonneMoraleProxyResponse;

      const existingDirigeant = newDirigeants.find(
        (item) =>
          isPersonneMorale(item) &&
          item.siren === personneMorale.siren &&
          // foreign companies and public bodies may have no siren
          (item.siren || item.denomination === personneMorale.denomination)
      );

      if (existingDirigeant) {
        existingDirigeant.roles.push({
          label: formatRole(dirigeant.role),
          dateDemission: personneMorale.dateDemission,
          estDemissionnaire: personneMorale.estDemissionnaire,
        });
      } else {
        newDirigeants.push({
          siren: personneMorale.siren,
          denomination: personneMorale.denomination,
          natureJuridique: personneMorale.natureJuridique,
          roles: [
            {
              label: formatRole(personneMorale.role),
              dateDemission: personneMorale.dateDemission,
              estDemissionnaire: personneMorale.estDemissionnaire,
            },
          ],
        });
      }
    } else {
      const etatCivil = dirigeant as IRNEEtatCivilProxyResponse;

      const { prenom, prenoms } = formatFirstNames(etatCivil.prenom, ", ");

      const nom = formatLastName(etatCivil.nom);
      const nomUsage = formatLastName(etatCivil.nomUsage);

      const existingDirigeant = newDirigeants.find(
        (item) =>
          !isPersonneMorale(item) &&
          item.nom === nom &&
          item.nomUsage === nomUsage &&
          item.prenoms === prenoms &&
          item.dateNaissancePartial === dirigeant.dateNaissancePartial
      );

      if (existingDirigeant) {
        existingDirigeant.roles.push({
          label: formatRole(dirigeant.role),
          dateDemission: dirigeant.dateDemission,
          estDemissionnaire: dirigeant.estDemissionnaire,
        });
      } else {
        newDirigeants.push({
          sexe: null,
          nom: formatLastName(etatCivil.nom),
          nomUsage: formatLastName(etatCivil.nomUsage),
          dateNaissance: "",
          dateNaissancePartial: etatCivil.dateNaissancePartial,
          prenom,
          prenoms,
          roles: [
            {
              label: formatRole(etatCivil.role),
              dateDemission: etatCivil.dateDemission,
              estDemissionnaire: etatCivil.estDemissionnaire,
            },
          ],
        });
      }
    }
  }

  return newDirigeants;
}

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
