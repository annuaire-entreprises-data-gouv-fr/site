import { HttpNotFound } from "#/clients/exceptions";
import { EAdministration } from "#/models/administrations/e-administration";
import { APINotRespondingFactory } from "#/models/api-not-responding";
import {
  FetchRessourceException,
  type IExceptionContext,
} from "#/models/exceptions";
import type {
  IDirigeants,
  IDirigeantsMergedIGInpi,
  IEtatCivil,
  IPersonneMorale,
} from "#/models/rne/types";
import { isPersonneMorale } from "#/utils/helpers/is-personne-morale";
import { logErrorInSentry } from "#/utils/sentry";

export function handleApiEntrepriseError(
  e: any,
  context: IExceptionContext & { apiResource: string }
) {
  if (e instanceof HttpNotFound) {
    return APINotRespondingFactory(EAdministration.DINUM, 404);
  }

  logErrorInSentry(
    new FetchRessourceException({
      cause: e,
      ressource: "APIEntreprise",
      context,
      administration: EAdministration.DINUM,
    })
  );
  return APINotRespondingFactory(EAdministration.DINUM, e.status || 500);
}

const createUniqueKey = (dirigeant: IEtatCivil | IPersonneMorale): string => {
  if ("siren" in dirigeant) {
    // foreign companies and public bodies may have no siren
    return `pm-${dirigeant.siren || dirigeant.denomination}`;
  }
  const prenoms = dirigeant.prenoms || "";
  const nom = dirigeant.nom || "";

  const hasNomDeNaissanceMatch = nom.match(/\(([^)]+)\)/);
  const nomDeNaissance = hasNomDeNaissanceMatch
    ? hasNomDeNaissanceMatch[1]
    : nom;

  const partialDate =
    dirigeant.dateNaissancePartial ||
    dirigeant.dateNaissance?.slice(0, 7) ||
    "";
  return `pf-${prenoms}-${nomDeNaissance}-${partialDate}`;
};

export const mergeDirigeants = ({
  rne: dirigeantsRNE,
  rcs: dirigeantsRCS,
}: {
  rne: IDirigeants;
  rcs: IDirigeants;
}): IDirigeantsMergedIGInpi => {
  const result: IDirigeantsMergedIGInpi = dirigeantsRCS.map((dirigeant) => ({
    ...dirigeant,
    isInInpi: false,
    isInIg: true,
    roles: dirigeant.roles.map((role) => ({
      ...role,
      isInInpi: false,
      isInIg: true,
    })),
  }));

  for (const dirigeant of dirigeantsRNE) {
    const currentDirigeantKey = createUniqueKey(dirigeant);

    const foundDirigeant = result.find(
      (d) => createUniqueKey(d) === currentDirigeantKey
    );

    if (foundDirigeant) {
      foundDirigeant.isInInpi = true;

      if (!(isPersonneMorale(dirigeant) || isPersonneMorale(foundDirigeant))) {
        foundDirigeant.nom = dirigeant.nom;
        foundDirigeant.nomUsage = dirigeant.nomUsage;
      }

      for (const role of dirigeant.roles) {
        const existingRole = foundDirigeant.roles.find(
          (item) => item.label === role.label
        );

        if (existingRole) {
          if (!existingRole.isInInpi || existingRole.estDemissionnaire) {
            existingRole.dateDemission = role.dateDemission;
            existingRole.estDemissionnaire = role.estDemissionnaire;
          }
          existingRole.isInInpi = true;
        } else {
          foundDirigeant.roles.push({
            ...role,
            isInInpi: true,
            isInIg: false,
          });
        }
      }
    } else {
      result.push({
        ...dirigeant,
        isInInpi: true,
        isInIg: false,
        roles: dirigeant.roles.map((role) => ({
          ...role,
          isInInpi: true,
          isInIg: false,
        })),
      });
    }
  }

  return result;
};
